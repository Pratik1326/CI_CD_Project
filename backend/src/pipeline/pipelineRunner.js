const fs = require("fs");
const os = require("os");
const path = require("path");
const net = require("net");
const { exec } = require("child_process");
const Project = require("../models/Project");
const { checkAndAwardAchievements } = require("../controllers/achievementController");

const CLEANUP_ENABLED = process.env.CLEANUP_ENABLED !== 'false';
const GIT_CLONE_RETRIES = parseInt(process.env.GIT_CLONE_RETRIES) || 3;
const DEFAULT_NODE_PORT = 5000;
const DEFAULT_PYTHON_PORT = 8000;
const DEFAULT_STATIC_PORT = 80;
const BUILD_TIMEOUT = parseInt(process.env.BUILD_TIMEOUT_MS) || 600000; // 10 min
const DOCKER_MEMORY = process.env.DOCKER_MEMORY || "1g";
const DOCKER_CPU = process.env.DOCKER_CPU || "1.0";

// Global pipeline lock - only one pipeline at a time
let pipelineLock = {
  isRunning: false,
  currentProjectId: null,
  queue: []
};

const ts = () => new Date().toLocaleTimeString();

let saveQueue = Promise.resolve();
function appendLog(project, line) {
  saveQueue = saveQueue
    .then(async () => {
      project.addLog(line);
      await project.save();
    })
    .catch((err) => console.error("❌ Log Save Error:", err));
  return saveQueue;
}

function runCmd(cwd, cmd, onChunk, timeout = BUILD_TIMEOUT) {
  return new Promise((resolve, reject) => {
    const proc = exec(cmd, { 
      cwd, 
      shell: true, 
      maxBuffer: 1024 * 1024 * 50,
      timeout 
    });

    let timedOut = false;
    const timeoutHandle = setTimeout(() => {
      timedOut = true;
      proc.kill();
      reject(new Error(`Command timeout after ${timeout}ms`));
    }, timeout);

    proc.stdout.on("data", (d) => onChunk && onChunk(d.toString()));
    proc.stderr.on("data", (d) => onChunk && onChunk(d.toString()));

    proc.on("exit", (code) => {
      clearTimeout(timeoutHandle);
      if (timedOut) return;
      if (code === 0) return resolve();
      reject(new Error(`Command failed (${code}): ${cmd.substring(0, 100)}`));
    });

    proc.on("error", (err) => {
      clearTimeout(timeoutHandle);
      reject(err);
    });
  });
}

async function stopAllOldContainers(project) {
  try {
    await appendLog(project, "🧹 Stopping old containers for this project...");

    const projectIdSuffix = project._id.toString().slice(-6);
    const listCmd = `docker ps -a --format "{{.Names}}"`;
    const containerList = await new Promise((resolve) => {
      exec(listCmd, (err, stdout) => {
        if (stdout && stdout.trim()) {
          const allContainers = stdout.trim().split("\n");
          // Only stop containers for THIS project (by ID suffix)
          const projectContainers = allContainers.filter((c) => c && c.includes(projectIdSuffix));
          resolve(projectContainers);
        } else {
          resolve([]);
        }
      });
    });

    if (containerList && containerList.length > 0) {
      for (const containerName of containerList) {
        try {
          await runCmd(process.cwd(), `docker stop ${containerName}`, null, 10000);
          await runCmd(process.cwd(), `docker rm ${containerName}`, null, 10000);
          await appendLog(project, `  ✅ Removed:  ${containerName}`);
        } catch (e) {
          // Continue on individual failures
        }
      }
      await new Promise((r) => setTimeout(r, 2000));
    } else {
      await appendLog(project, "  ℹ️ No old containers found");
    }
  } catch (err) {
    await appendLog(project, `ℹ️ Cleanup completed`);
  }
}

async function removeContainerIfExists(project, containerName) {
  try {
    // Try multiple times to ensure complete removal
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        // Stop container (ignore if not running)
        await runCmd(process.cwd(), `docker stop ${containerName}`, null, 5000);
      } catch {}

      try {
        // Force remove (works for any state: running, created, exited)
        await runCmd(process.cwd(), `docker rm -f ${containerName}`, null, 5000);
        if (attempt === 1) {
          await appendLog(project, `✅ Removed container: ${containerName}`);
        }
      } catch {}

      // Verify it's actually gone
      const stillExists = await new Promise((resolve) => {
        exec(`docker ps -a --filter "name=^${containerName}$" --format "{{.Names}}"`, (err, stdout) => {
          resolve(stdout.trim() === containerName);
        });
      });

      if (!stillExists) {
        return true; // Successfully removed
      }

      // Wait before retry
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }

    // Final log if still not removed
    await appendLog(project, `⚠️ Container ${containerName} may still exist`);
    return true;
  } catch (err) {
    return false;
  }
}

async function ensurePortIsFree(project, port) {
  try {
    // Check if any Docker container is using this port
    const containerUsingPort = await new Promise((resolve) => {
      exec(`docker ps --filter "publish=${port}" --format "{{.Names}}"`, (err, stdout) => {
        resolve(stdout.trim());
      });
    });

    if (containerUsingPort) {
      await appendLog(project, `⚠️ Port ${port} occupied by ${containerUsingPort} - removing...`);
      await runCmd(process.cwd(), `docker rm -f ${containerUsingPort}`, null, 5000);
      await new Promise((r) => setTimeout(r, 2000));
    }

    // Double-check with network port check
    const isPortFree = await new Promise((resolve) => {
      const server = net.createServer()
        .once('error', () => resolve(false))
        .once('listening', () => {
          server.close();
          resolve(true);
        })
        .listen(port, '0.0.0.0');
    });

    if (!isPortFree) {
      await appendLog(project, `❌ Port ${port} still occupied - trying alternate port...`);
      return false;
    }

    return true;
  } catch (err) {
    return false;
  }
}

async function removeNetworkIfExists(project, networkName) {
  try {
    await runCmd(process.cwd(), `docker network rm ${networkName}`, null, 10000);
    await appendLog(project, `✅ Removed network: ${networkName}`);
    return true;
  } catch {
    return false;
  }
}

// ❌ REMOVED: patchMongoURIs function
// Security issue: Modifying student source code is dangerous and breaks advanced configs
// MongoDB connection MUST be configured via environment variables only:
// - MONGO_URI=mongodb://mongo-db:27017/test (passed to containers automatically)
// - Students should use process.env.MONGO_URI in their code

async function retryClone(project, workDir, maxRetries = GIT_CLONE_RETRIES) {
  // Validate GitHub URL to prevent shell injection
  if (!/^https:\/\/github\.com\/[\w\-]+\/[\w\-]+/.test(project.repoLink)) {
    throw new Error("Invalid GitHub URL. Must be https://github.com/user/repo format");
  }

  const token = process.env.GITHUB_TOKEN || null;
  const repoLink = token ? project.repoLink.replace("https://", `https://${token}@`) : project.repoLink;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await appendLog(project, `🔁 Clone attempt ${attempt}/${maxRetries}...`);
      const shallow = attempt === 1 ? "--depth=1" : "";
      await runCmd(workDir, `git clone ${shallow} "${repoLink}" src`, null, 60000);
      await appendLog(project, `✅ Clone successful`);
      
      const repoDir = path.join(workDir, "src");
      // Note: MongoDB URI passed via ENV variables only (no code patching)
      return repoDir;
    } catch (err) {
      await appendLog(project, `⚠️ Clone failed:  ${err.message}`);
      if (attempt === maxRetries) throw new Error("Git clone failed after retries");
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

async function ensureDockerAlive(project) {
  try {
    await runCmd(process.cwd(), "docker info", null, 10000);
    
    const totalMem = os.totalmem();
    if (totalMem < 4 * 1024 * 1024 * 1024) {
      await appendLog(project, "⚠️ Warning: Low RAM detected (< 4GB)");
    }
  } catch {
    await appendLog(project, "❌ Docker not running. Start Docker Desktop.");
    throw new Error("Docker not running");
  }
}

async function findFreePort(start = 5001, end = 5999) {
  const tryPort = (port) =>
    new Promise((resolve) => {
      const server = net
        .createServer()
        .once("error", () => resolve(false))
        .once("listening", () => server.close(() => resolve(port)))
        .listen(port, "0.0.0.0");
    });

  for (let port = start; port <= end; port++) {
    const free = await tryPort(port);
    if (free) return free;
  }
  throw new Error("No free ports in range 5001-5999");
}

function findStaticRoot(workDir) {
  const queue = [workDir];
  const visited = new Set();
  const candidates = [];

  while (queue.length) {
    const d = queue.shift();
    if (visited.has(d)) continue;
    visited.add(d);

    try {
      const items = fs.readdirSync(d);
      for (const it of items) {
        if (['node_modules', '.git', '.env'].includes(it)) continue;
        
        const full = path.join(d, it);
        try {
          const stat = fs.statSync(full);
          if (stat.isDirectory()) {
            queue.push(full);
          } else if (stat.isFile() && it.toLowerCase() === "index.html") {
            candidates.push(d);
          }
        } catch {}
      }
    } catch {}
  }

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.split(path.sep).length - b.split(path.sep).length);
  const chosen = candidates[0];
  return chosen === workDir ? "." : path.relative(workDir, chosen);
}

function readPackageJson(workDir) {
  const p = path.join(workDir, "package.json");
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return null;
  }
}

function findPythonProject(dir, depth = 0) {
  if (depth > 3) return false;

  const pythonFiles = ['requirements.txt', 'app.py', 'main.py', 'manage.py'];
  if (pythonFiles.some(f => fs.existsSync(path.join(dir, f)))) {
    return true;
  }

  try {
    const items = fs.readdirSync(dir);
    for (const item of items) {
      if ([".git", "node_modules", ".venv", "venv", "__pycache__", ".env"].includes(item)) {
        continue;
      }
      const full = path.join(dir, item);
      try {
        if (fs.statSync(full).isDirectory()) {
          if (findPythonProject(full, depth + 1)) return true;
        }
      } catch {}
    }
  } catch {}

  return false;
}

function findJupyterNotebook(dir, depth = 0) {
  if (depth > 3) return false;

  try {
    const items = fs.readdirSync(dir);
    for (const item of items) {
      if ([".git", "node_modules", ".venv", "venv", "__pycache__", ".env"].includes(item)) {
        continue;
      }
      const full = path.join(dir, item);
      try {
        const stat = fs.statSync(full);
        if (stat.isFile() && item.endsWith('.ipynb')) {
          return true;
        }
        if (stat.isDirectory() && depth < 3) {
          if (findJupyterNotebook(full, depth + 1)) return true;
        }
      } catch {}
    }
  } catch {}

  return false;
}

function detectProjectType(workDir) {
  // Check for Jupyter notebooks FIRST
  if (findJupyterNotebook(workDir)) {
    return "ml-notebook";
  }

  const pkg = readPackageJson(workDir);
  
  if (pkg) {
    const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    const scripts = pkg.scripts || {};

    const isBackend =
      !!deps.express ||
      !!deps.koa ||
      !!deps. fastify ||
      !!deps. nestjs ||
      !!deps['@nestjs/core'] ||
      Object.values(scripts).some((s) => /^(node|nodemon|ts-node)\s/. test(s));

    const isReact = !!deps.react || !!deps["react-dom"];
    const isVite = !!deps.vite || !!scripts.dev?. includes("vite") || !!scripts.build?.includes("vite");
    const hasReactScripts = !!deps["react-scripts"];
    const isFrontend = isReact || isVite || hasReactScripts;

    if (isBackend) return "node";
    if (isFrontend && (scripts.build || isVite)) return "static";
    if (isFrontend) return "static";
  }

  if (findPythonProject(workDir)) return "python";

  const staticRoot = findStaticRoot(workDir);
  if (staticRoot) return "static";

  const serverFiles = ["server.js", "app.js", "index.js"];
  if (serverFiles.some(f => fs.existsSync(path.join(workDir, f)))) {
    return "node";
  }

  return "unknown";
}

function detectDatabases(workDir) {
  const pkg = readPackageJson(workDir);
  if (!pkg) return {};
  
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  return {
    mongo: !!deps.mongoose || !!deps.mongodb,
    mysql: !!deps.mysql || !!deps.mysql2 || !!deps.sequelize,
    postgres: !!deps.pg || !!deps["pg-promise"] || !!deps.typeorm,
  };
}

function detectFrontend(workDir) {
  const candidates = ["client", "frontend", "app", "ui"];
  for (const dir of candidates) {
    const pkg = path.join(workDir, dir, "package.json");
    if (fs.existsSync(pkg)) {
      try {
        const json = JSON.parse(fs.readFileSync(pkg, "utf8"));
        if (json.dependencies?.react || json.devDependencies?.react) return dir;
      } catch {}
    }
  }
  return null;
}

function injectAPIURL(targetDir, apiURL, project) {
  const envContent = `VITE_API_URL=${apiURL}\nREACT_APP_API_URL=${apiURL}\nNEXT_PUBLIC_API_URL=${apiURL}\n`;
  const envPath = path.join(targetDir, ".env.production");
  try {
    fs.writeFileSync(envPath, envContent, "utf8");
    appendLog(project, `🔗 Injected API URL: ${apiURL}`);
    return true;
  } catch (err) {
    appendLog(project, `⚠️ Could not inject API URL: ${err.message}`);
    return false;
  }
}

function detectInternalPort(workDir, projectType) {
  const envPath = path.join(workDir, ".env");
  if (fs.existsSync(envPath)) {
    try {
      const content = fs.readFileSync(envPath, "utf8");
      const m = content.match(/PORT\s*=\s*(\d{2,5})/i);
      if (m) return parseInt(m[1], 10);
    } catch {}
  }

  const pkg = readPackageJson(workDir);
  if (pkg) {
    const scripts = Object.values(pkg.scripts || {});
    for (const s of scripts) {
      const match = s.match(/PORT\s*=\s*(\d{2,5})/);
      if (match) return parseInt(match[1], 10);
    }
  }

  const serverFiles = ["server.js", "app.js", "index.js"];
  for (const f of serverFiles) {
    const fp = path.join(workDir, f);
    if (fs.existsSync(fp)) {
      try {
        const content = fs.readFileSync(fp, "utf8");
        const m =
          content.match(/listen\(\s*(process\.env\.PORT\s*\|\|\s*)?(\d{2,5})/i) ||
          content.match(/listen\(\s*(\d{2,5})\s*[,\)]/i);
        if (m && m[2]) return parseInt(m[2], 10);
      } catch {}
    }
  }

  if (projectType === "node") return DEFAULT_NODE_PORT;
  if (projectType === "python") return DEFAULT_PYTHON_PORT;
  if (projectType === "static") return DEFAULT_STATIC_PORT;
  return DEFAULT_NODE_PORT;
}

async function cleanupProjectResources(project) {
  const idSuffix = project._id.toString().slice(-6);
  const containers = [`ci-${idSuffix}`, `mongo-${idSuffix}`];
  const network = `net-${idSuffix}`;

  await appendLog(project, "🧹 Cleaning project resources...");
  for (const c of containers) {
    await removeContainerIfExists(project, c);
  }
  await removeNetworkIfExists(project, network);
}

async function startDatabase(project, projectId, dbType) {
  const idSuffix = projectId.toString().slice(-6);
  const network = `net-${idSuffix}`;
  const dbName = `${dbType}-${idSuffix}`;

  await appendLog(project, `🔌 Setting up network:  ${network}`);
  try {
    await runCmd(process.cwd(), `docker network inspect ${network}`, null, 10000);
    await appendLog(project, `✅ Network exists: ${network}`);
  } catch {
    await appendLog(project, `🌐 Creating network... `);
    await runCmd(process.cwd(), `docker network create ${network}`, null, 10000);
    await appendLog(project, `✅ Network created`);
  }

  await removeContainerIfExists(project, dbName);

  if (dbType === "mongo") {
    await appendLog(project, "🗄 Starting MongoDB...");
    await runCmd(process.cwd(), `docker run -d --name ${dbName} --network ${network} mongo:7`, null, 30000);
    await appendLog(project, "⏳ Waiting for MongoDB.. .");
    await new Promise((r) => setTimeout(r, 5000));
  }

  const mongoURI = `mongodb://${dbName}:27017/test`;
  return {
    network,
    envExtras: `-e MONGO_URI="${mongoURI}" -e MONGO_URL="${mongoURI}" -e DB_HOST=${dbName}`,
  };
}

function ensureDockerfile(workDir) {
  const dockerfilePath = path.join(workDir, "Dockerfile");
  const projectType = detectProjectType(workDir);

  if (fs.existsSync(dockerfilePath)) {
    try {
      fs.unlinkSync(dockerfilePath);
    } catch {}
  }

  let content = "";

  function ensureStartScript() {
    const pkgPath = path.join(workDir, "package.json");
    const serverFile = fs.existsSync(path.join(workDir, "server.js"))
      ? "server.js"
      : fs.existsSync(path.join(workDir, "app.js"))
      ? "app.js"
      : null;

    if (fs.existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
        pkg.scripts = pkg.scripts || {};
        if (!pkg.scripts.start && serverFile) {
          pkg.scripts.start = `node ${serverFile}`;
          fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2), "utf8");
        }
      } catch {}
    } else if (serverFile) {
      const minimal = {
        name: "auto-generated",
        version: "1.0.0",
        scripts: { start: `node ${serverFile}` },
      };
      try {
        fs.writeFileSync(pkgPath, JSON.stringify(minimal, null, 2), "utf8");
      } catch {}
    }
  }

  if (projectType === "node") {
    const frontendDir = detectFrontend(workDir);
    ensureStartScript();

    const pkg = readPackageJson(workDir) || {};
    const script = pkg.scripts?.server ?  "server" : "start";

    if (frontendDir) {
      content = `FROM node:18-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . . 
WORKDIR /app/${frontendDir}
RUN npm install && npm run build

FROM node:18-slim
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY --from=builder /app . 
EXPOSE ${DEFAULT_NODE_PORT}
ENV PORT=${DEFAULT_NODE_PORT}
ENV HOST=0.0.0.0
CMD ["npm", "run", "${script}"]`;
    } else {
      content = `FROM node:18-slim
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE ${DEFAULT_NODE_PORT}
ENV PORT=${DEFAULT_NODE_PORT}
ENV HOST=0.0.0.0
CMD ["npm", "run", "${script}"]`;
    }
  } else if (projectType === "python") {
    content = `FROM python:3.11-slim
WORKDIR /app
COPY . .
RUN pip install -r requirements.txt || echo "No requirements.txt found"
EXPOSE ${DEFAULT_PYTHON_PORT}
ENV FLASK_APP=app.py
ENV HOST=0.0.0.0
CMD ["python", "app.py"]`;
  } else if (projectType === "static") {
    // Check if this is a buildable project (React, Vite, etc.) or plain HTML
    const pkg = readPackageJson(workDir);
    const hasBuildScript = pkg?.scripts?.build;
    const hasViteOrReact = pkg && (
      pkg.dependencies?.react || 
      pkg.dependencies?.vite || 
      pkg.devDependencies?.react || 
      pkg.devDependencies?.vite
    );

    if (hasBuildScript || hasViteOrReact) {
      // LEVEL 3: React/Vite project - MUST build
      // Vite uses 'dist', CRA uses 'build' - check package.json or default to dist
      let buildDir = 'dist';
      if (pkg.dependencies?.['react-scripts'] || pkg.devDependencies?.['react-scripts']) {
        buildDir = 'build'; // Create React App
      }
      
      content = `FROM node:18-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
WORKDIR /usr/share/nginx/html
RUN rm -rf *
COPY --from=builder /app/${buildDir} .
RUN echo 'error_page 404 =200 /index.html;' > /etc/nginx/conf.d/spa.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]`;
    } else {
  // LEVEL 2: Plain HTML/CSS/JS (NO SPA ROUTING)
  const staticRoot = findStaticRoot(workDir);
  const copySource = staticRoot && staticRoot !== "." ? staticRoot.replace(/\\/g, "/") : ".";
  
  content = `FROM nginx:alpine
WORKDIR /usr/share/nginx/html
RUN rm -rf *
COPY ${copySource} .
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]`;
}

  } else {
    // Unknown type - try to serve as static
    const staticRoot = findStaticRoot(workDir);
    const copySource = staticRoot && staticRoot !== "." ? staticRoot.replace(/\\/g, "/") : ".";

    content = `FROM nginx:alpine
WORKDIR /usr/share/nginx/html
RUN rm -rf *
COPY ${copySource} .
RUN echo 'error_page 404 =200 /index.html;' > /etc/nginx/conf.d/spa.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]`;
  }

  try {
    fs.writeFileSync(dockerfilePath, content, "utf8");
  } catch {}
}

async function dockerBuild(project, workDir, tag) {
  project.updateStage('building');
  await project.save();
  
  await appendLog(project, `🐳 Building image: ${tag}`);
  try {
    let loggedBuild = false;
    await runCmd(workDir, `docker build -t ${tag} .`, (chunk) => {
      if (!loggedBuild && chunk && chunk.includes("npm run build")) {
        loggedBuild = true;
        appendLog(project, "🎨 Building frontend...");
      }
      if (chunk && chunk.trim() && !chunk.includes("npm WARN")) {
        appendLog(project, chunk.trim().substring(0, 200));
      }
    });
    await appendLog(project, `✅ Image built: ${tag}`);
  } catch (err) {
    await appendLog(project, `⚠️ Build failed, retrying with --no-cache...`);
    await runCmd(workDir, `docker build --no-cache -t ${tag} .`, (c) => {
      if (c && c.trim() && !c.includes("npm WARN")) {
        appendLog(project, c.trim().substring(0, 200));
      }
    });
  }
}

async function dockerRun(project, tag, port, containerName, network, envExtras = "", repoDir) {
  project.updateStage('deploying');
  await project.save();
  
  // STEP 1: Aggressively remove any existing container with this name
  await removeContainerIfExists(project, containerName);
  await new Promise((r) => setTimeout(r, 2000));
  
  // STEP 2: Verify container is completely gone
  const stillExists = await new Promise((resolve) => {
    exec(`docker ps -a --filter "name=^${containerName}$" --format "{{.Names}}"`, (err, stdout) => {
      resolve(stdout.trim() === containerName);
    });
  });
  
  if (stillExists) {
    await appendLog(project, `⚠️ Container still exists, forcing final removal...`);
    await runCmd(process.cwd(), `docker rm -f ${containerName}`, null, 5000);
    await new Promise((r) => setTimeout(r, 3000));
  }

  // STEP 3: Ensure port is free
  const portIsFree = await ensurePortIsFree(project, port);
  if (!portIsFree) {
    throw new Error(`Port ${port} is occupied and could not be freed`);
  }

  try {
    await runCmd(process.cwd(), `docker image inspect ${tag}`, null, 10000);
  } catch {
    throw new Error(`Docker image '${tag}' not found`);
  }

  const projectType = detectProjectType(repoDir);
  const internalPort = detectInternalPort(repoDir, projectType);

  let cmd = `docker run -d --name ${containerName}`;
  
  // Add resource limits
  cmd += ` --memory="${DOCKER_MEMORY}" --cpus="${DOCKER_CPU}"`;
  
  // Add CI label for targeted cleanup
  cmd += ` --label cicd=true`
  
  if (network) {
    cmd += ` --network ${network}`;
  }

  if (envExtras) {
    cmd += ` ${envExtras}`;
  }

  // Inject API URL for student projects to connect to backend
  if (process.env.PUBLIC_API_URL) {
    cmd += ` -e PUBLIC_API_URL=${process.env.PUBLIC_API_URL}`;
    cmd += ` -e VITE_API_URL=${process.env.PUBLIC_API_URL}`;
    cmd += ` -e REACT_APP_API_URL=${process.env.PUBLIC_API_URL}`;
  }

  cmd += ` -e PORT=${internalPort} -e HOST=0.0.0.0 -e NODE_ENV=production -p ${port}:${internalPort} ${tag}`;

  const baseURL = process.env.PUBLIC_BASE_URL || 'http://localhost';
  if (!process.env.PUBLIC_BASE_URL) {
    await appendLog(project, `ℹ️ Using localhost for preview URLs`);
  }

  await appendLog(project, `▶ Starting on ${baseURL}:${port}`);
  
  // Log full command for debugging (without sensitive tokens)
  const safeCmd = cmd.replace(/MONGO_URI="[^"]*"/g, 'MONGO_URI="***"');
  await appendLog(project, `📝 Docker command: ${safeCmd.substring(0, 300)}`);

  try {
    await runCmd(process.cwd(), cmd, null, 30000);
    await new Promise((r) => setTimeout(r, 3000));

    const isRunning = await new Promise((resolve) => {
      exec(`docker ps --filter "name=${containerName}" --format "{{.ID}}"`, (err, stdout) => {
        resolve(!!stdout.trim());
      });
    });

    if (isRunning) {
      await appendLog(project, `✅ Container running: ${containerName}`);
    } else {
      throw new Error("Container exited immediately");
    }
  } catch (err) {
    // Log the actual Docker error
    await appendLog(project, `❌ Docker run failed: ${err.message}`);
    
    try {
      const logs = await new Promise((resolve) => {
        exec(`docker logs ${containerName}`, (e, stdout, stderr) => {
          resolve((stdout + stderr).substring(0, 500));
        });
      });
      if (logs && logs.trim()) {
        await appendLog(project, `📋 Container logs: ${logs}`);
      }
    } catch {}
    
    // Check if container exists but exited
    try {
      const inspect = await new Promise((resolve) => {
        exec(`docker inspect ${containerName} --format="{{.State.Status}}"`, (e, stdout) => {
          resolve(stdout.trim());
        });
      });
      if (inspect) {
        await appendLog(project, `📊 Container status: ${inspect}`);
      }
    } catch {}

    throw new Error(`Failed to start: ${err.message}`);
  }
}

async function cleanupResources(tempDir) {
  if (!CLEANUP_ENABLED) return;
  try {
    if (tempDir && fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  } catch {}

  // Only cleanup CI-labeled containers (project-scoped, not global)
  try {
    await runCmd(process.cwd(), 'docker rm -f $(docker ps -aq --filter label=cicd=true)', null, 10000);
  } catch {
    // Command may fail if no containers found, that's ok
  }
}

async function runPipelineInternal(projectId) {
  const startTime = Date.now();
  const project = await Project.findById(projectId);
  if (!project) throw new Error("Project not found");

  let tempDir = null;
  try {
    project.markAsRunning(); // Sets status to 'cloning'
    await project.save();

    await ensureDockerAlive(project);
    await stopAllOldContainers(project);
    await cleanupProjectResources(project);

    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), `ci-${project._id}-`));
    await appendLog(project, `🗂 Workspace: ${tempDir}`);

    const repoDir = await retryClone(project, tempDir);
    await appendLog(project, `📁 Cloned successfully`);

    // Use user-selected type if provided, otherwise auto-detect
    const detectedType = project.type && project.type !== 'auto'
      ? project.type
      : detectProjectType(repoDir);
    await appendLog(project, `🔎 Type: ${detectedType}`);

    // Handle ML Notebooks specially - no Docker deployment
    if (detectedType === 'ml-notebook') {
      await appendLog(project, `📓 Jupyter Notebook detected`);
      await appendLog(project, `ℹ️ Notebooks are review-only (no execution)`);
      await appendLog(project, `✅ Files available for download and review`);
      
      const duration = Date.now() - startTime;
      project.markAsSuccess(duration, null); // No preview URL for notebooks
      project.type = 'ml-notebook';
      await project.save();

      if (CLEANUP_ENABLED) await cleanupResources(tempDir);
      return;
    }

    // Python Flask warning
    if (detectedType === 'python') {
      await appendLog(project, `⚠️ Flask apps must bind to 0.0.0.0:8000 or they won't be reachable`);
      await appendLog(project, `💡 Example: app.run(host="0.0.0.0", port=8000)`);
    }

    // Detect if MERN stack (has frontend folder)
    const frontendDir = detectFrontend(repoDir);
    const isMERN = frontendDir && (detectedType === 'node' || detectedType === 'static');

    if (isMERN) {
      // ===== LEVEL 4: MERN FULLSTACK =====
      await appendLog(project, `🎯 MERN Stack detected (frontend: ${frontendDir})`);

      // Step 1: Setup database if needed
      const dbs = detectDatabases(repoDir);
      let dbEnv = "";
      let network = "";
      
      if (dbs.mongo) {
        const { network: net, envExtras } = await startDatabase(project, project._id, "mongo");
        network = net;
        dbEnv = envExtras;
      }

      // Step 2: Build and start BACKEND FIRST
      await appendLog(project, `🔧 Step 1/3: Building backend...`);
      ensureDockerfile(repoDir);
      const backendTag = `ci-backend-${project._id.toString().slice(-6)}`;
      await dockerBuild(project, repoDir, backendTag);

      const backendPort = await findFreePort();
      const backendContainer = `ci-backend-${project._id.toString().slice(-6)}`;
      await appendLog(project, `▶ Step 2/3: Starting backend on port ${backendPort}...`);
      await dockerRun(project, backendTag, backendPort, backendContainer, network, dbEnv, repoDir);

      // Step 3: Inject API URL into frontend
      const baseURL = process.env.PUBLIC_BASE_URL || 'http://localhost';
      const apiURL = `${baseURL}:${backendPort}`;
      const frontendPath = path.join(repoDir, frontendDir);
      await appendLog(project, `🔗 Step 3/3: Injecting API URL into frontend...`);
      injectAPIURL(frontendPath, apiURL, project);

      // Step 4: Build frontend
      await appendLog(project, `🎨 Building frontend with API: ${apiURL}`);
      const frontendTag = `ci-frontend-${project._id.toString().slice(-6)}`;
      
      // Detect build directory for frontend
      const frontendPkg = readPackageJson(frontendPath);
      let buildDir = 'dist'; // Vite default
      if (frontendPkg?.dependencies?.['react-scripts'] || frontendPkg?.devDependencies?.['react-scripts']) {
        buildDir = 'build'; // Create React App
      }
      
      // Create Dockerfile for frontend in frontend dir
      const frontendDockerfile = `FROM node:18-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
WORKDIR /usr/share/nginx/html
RUN rm -rf *
COPY --from=builder /app/${buildDir} .
RUN echo 'error_page 404 =200 /index.html;' > /etc/nginx/conf.d/spa.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]`;
      
      fs.writeFileSync(path.join(frontendPath, "Dockerfile"), frontendDockerfile, "utf8");
      await dockerBuild(project, frontendPath, frontendTag);

      // Step 5: Start frontend
      const frontendPort = await findFreePort();
      const frontendContainer = `ci-frontend-${project._id.toString().slice(-6)}`;
      await appendLog(project, `🌐 Starting frontend on port ${frontendPort}...`);
      await dockerRun(project, frontendTag, frontendPort, frontendContainer, network, "", frontendPath);

      // Success!
      const duration = Date.now() - startTime;
      const previewURL = `${baseURL}:${frontendPort}`;
      project.markAsSuccess(duration, previewURL);
      await project.save();

      await appendLog(project, `✅ MERN Stack deployed successfully!`);
      await appendLog(project, `   Frontend: ${previewURL}`);
      await appendLog(project, `   Backend: ${apiURL}`);

    } else if (detectedType === 'static') {
      // ===== LEVEL 3: STATIC REACT/VITE (with possible API calls) =====
      await appendLog(project, `🎨 Static frontend detected`);
      
      // Inject default API URL for any API calls
      const defaultAPI = process.env.DEFAULT_API_URL || 'http://localhost:5000';
      injectAPIURL(repoDir, defaultAPI, project);

      ensureDockerfile(repoDir);
      const tag = `ci-${project._id.toString().slice(-6)}`;
      await dockerBuild(project, repoDir, tag);

      const port = await findFreePort();
      const containerName = `ci-${project._id.toString().slice(-6)}`;
      await dockerRun(project, tag, port, containerName, "", "", repoDir);

      const duration = Date.now() - startTime;
      const baseURL = process.env.PUBLIC_BASE_URL || 'http://localhost';
      const previewURL = `${baseURL}:${port}`;
      project.markAsSuccess(duration, previewURL);
      await project.save();

    } else {
      // ===== LEVEL 1, 2, 5: Node backend, Python, or simple static =====
      ensureDockerfile(repoDir);
      const tag = `ci-${project._id.toString().slice(-6)}`;
      await dockerBuild(project, repoDir, tag);

      const port = await findFreePort();
      const containerName = `ci-${project._id.toString().slice(-6)}`;

      const dbs = detectDatabases(repoDir);
      let dbEnv = "";
      let network = "";
      
      if (dbs.mongo && !USE_ATLAS) {
        // Local development: Use Docker MongoDB
        const { network: net, envExtras } = await startDatabase(project, project._id, "mongo");
        network = net;
        dbEnv = envExtras;
      } else if (dbs.mongo && USE_ATLAS) {
        // AWS/Production: Use MongoDB Atlas
        await appendLog(project, `🌐 Using MongoDB Atlas (USE_ATLAS=true)`);
        if (!process.env.MONGO_URI) {
          throw new Error("MONGO_URI not set in .env - required when USE_ATLAS=true");
        }
        dbEnv = `-e MONGO_URI="${process.env.MONGO_URI}" -e MONGO_URL="${process.env.MONGO_URI}"`;
        await appendLog(project, `✅ MongoDB Atlas configured`);
      }

      await dockerRun(project, tag, port, containerName, network, dbEnv, repoDir);

      const duration = Date.now() - startTime;
      const baseURL = process.env.PUBLIC_BASE_URL || 'http://localhost';
      const previewURL = `${baseURL}:${port}`;
      project.markAsSuccess(duration, previewURL);
      await project.save();
    }

    // Always award achievements on success
    try {
      await checkAndAwardAchievements(project.student.toString(), project._id.toString());
      await appendLog(project, `🏆 Achievements checked`);
    } catch (err) {
      console.error('❌ Achievement error:', err);
    }

    if (CLEANUP_ENABLED) await cleanupResources(tempDir);
    return;
  } catch (err) {
    try {
      project.markAsFailed(err.message);
      await project.save();
    } catch {}

    if (CLEANUP_ENABLED && tempDir) await cleanupResources(tempDir);
    return;
  }
}

// Process queue
async function processQueue() {
  if (pipelineLock.isRunning || pipelineLock.queue.length === 0) {
    return;
  }

  pipelineLock.isRunning = true;
  const projectId = pipelineLock.queue.shift();
  pipelineLock.currentProjectId = projectId;

  console.log(`🚀 Starting pipeline for project: ${projectId}`);
  console.log(`📋 Queue length: ${pipelineLock.queue.length}`);

  try {
    await runPipelineInternal(projectId);
  } catch (err) {
    console.error(`❌ Pipeline error for ${projectId}:`, err);
  } finally {
    pipelineLock.isRunning = false;
    pipelineLock.currentProjectId = null;
    
    // Process next in queue
    if (pipelineLock.queue.length > 0) {
      setTimeout(() => processQueue(), 1000);
    }
  }
}

async function runPipeline(projectId) {
  const project = await Project.findById(projectId);
  if (!project) throw new Error("Project not found");

  // Check max queue size to prevent overload
  const MAX_QUEUE_SIZE = 10;
  if (pipelineLock.queue.length >= MAX_QUEUE_SIZE) {
    throw new Error("Pipeline queue is full. Please try again later.");
  }

  // Start a new run
  project.startNewRun();
  await project.save();

  // Add to queue
  pipelineLock.queue.push(projectId);
  console.log(`📥 Project ${projectId} queued. Position: ${pipelineLock.queue.length}`);

  // Start processing if not already running
  if (!pipelineLock.isRunning) {
    processQueue();
  }

  return;
}

// Server restart recovery - reset stuck projects
async function recoverStuckProjects() {
  try {
    const result = await Project.updateMany(
      { status: { $in: ['cloning', 'building', 'deploying', 'running'] } },
      { 
        status: 'failed',
        $push: { 
          logs: `❌ Server restarted - pipeline interrupted at ${new Date().toLocaleString()}`
        }
      }
    );
    if (result.modifiedCount > 0) {
      console.log(`🔄 Reset ${result.modifiedCount} stuck project(s) after server restart`);
    }
  } catch (err) {
    console.error('❌ Failed to recover stuck projects:', err);
  }
}

// Don't call immediately - let app.js call it after MongoDB connects
// recoverStuckProjects();

module.exports = { runPipeline, recoverStuckProjects };