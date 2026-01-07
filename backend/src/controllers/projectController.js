const Project = require('../models/Project');
const { runPipeline, stopPipelineProcess } = require('../pipeline/pipelineRunner');
const Achievement = require('../models/Achievement');

// ========================================================================
// CREATE PROJECT
// ========================================================================
exports.createProject = async (req, res) => {
    try {
        const { name, description, type, repoLink } = req.body;

        if (!repoLink || !repoLink.includes('github.com')) {
            return res.status(400).json({
                success: false,
                message: 'Valid GitHub repository URL is required.'
            });
        }

        const project = new Project({
            student: req.user.id,
            name,
            description,
            type,
            repoLink,
            status: 'queued',
            currentRunNumber: 0,
            pipelineRuns: []
        });

        await project.save();

        // Auto start pipeline (async)
        runPipeline(project._id).catch(err => {
            console.error("❌ Pipeline error:", err);
        });

        return res.status(201).json({
            success: true,
            message: "Project created and queued",
            project
        });

    } catch (err) {
        console.error("❌ Error creating project:", err);
        return res.status(500).json({
            success: false,
            message: "Server error while creating project",
            error: err.message
        });
    }
};

// ========================================================================
// GET ALL PROJECTS (Student = own projects, Admin/Staff = all)
// ========================================================================
exports.getProjects = async (req, res) => {
    try {
        let filter = {};

        if (req.user.role === "student") {
            filter.student = req.user.id;
        }

        const projects = await Project.find(filter)
            .populate("student", "name email role")
            .sort({ updatedAt: -1 });

        return res.json({
            success: true,
            count: projects.length,
            projects
        });

    } catch (err) {
        console.error("❌ Error fetching projects:", err);
        return res.status(500).json({
            success: false,
            message: "Error fetching projects",
            error: err.message
        });
    }
};

// ========================================================================
// GET ALL PROJECTS (Admin + Staff)
// ========================================================================
exports.getAllProjects = async (req, res) => {
    try {
        const projects = await Project.find()
            .populate("student", "name email role")
            .sort({ updatedAt: -1 });

        return res.json({
            success: true,
            count: projects.length,
            projects
        });

    } catch (err) {
        console.error("❌ Error fetching all projects:", err);
        return res.status(500).json({
            success: false,
            message: "Error fetching all projects",
            error: err.message
        });
    }
};

// ========================================================================
// GET PROJECT BY ID
// ========================================================================
exports.getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate("student", "name email role");

        if (!project)
            return res.status(404).json({ success: false, message: "Project not found" });

        if (req.user.role === "student" && project.student._id.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: "Access denied" });
        }

        return res.json({ success: true, project });

    } catch (err) {
        console.error("❌ Error fetching project:", err);
        return res.status(500).json({
            success: false,
            message: "Error fetching project",
            error: err.message
        });
    }
};

// ========================================================================
// UPDATE PROJECT
// ========================================================================
exports.updateProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project)
            return res.status(404).json({ success: false, message: "Project not found" });

        if (req.user.role === "student" && project.student.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: "Access denied" });
        }

        const allowed = ["name", "description", "type", "repoLink"];

        allowed.forEach(field => {
            if (req.body[field] !== undefined) {
                project[field] = req.body[field];
            }
        });

        await project.save();

        return res.json({
            success: true,
            message: "Project updated successfully",
            project
        });

    } catch (err) {
        console.error("❌ Error updating project:", err);
        return res.status(500).json({ success: false, message: "Error updating project" });
    }
};

// ========================================================================
// DELETE PROJECT
// ========================================================================
exports.deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project)
            return res.status(404).json({ success: false, message: "Project not found" });

        if (req.user.role === "student" && project.student.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: "Access denied" });
        }

        await project.deleteOne();

        return res.json({ success: true, message: "Project deleted successfully" });

    } catch (err) {
        console.error("❌ Error deleting project:", err);
        return res.status(500).json({
            success: false,
            message: "Error deleting project",
            error: err.message
        });
    }
};

// ========================================================================
// RUN PIPELINE
// ========================================================================
exports.runPipeline = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project)
            return res.status(404).json({ success: false, message: "Project not found" });

        if (req.user.role === "student" && project.student.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: "Access denied" });
        }

        // Check if already queued or running
        if (project.status === "queued" || project.status === "cloning" || project.status === "building" || project.status === "deploying") {
            return res.status(400).json({ 
                success: false, 
                message: `Pipeline already ${project.status}` 
            });
        }

        // Try to queue the pipeline (may throw if queue is full)
        try {
            await runPipeline(project._id);
        } catch (queueErr) {
            return res.status(400).json({
                success: false,
                message: queueErr.message || "Failed to queue pipeline"
            });
        }

        return res.json({
            success: true,
            message: "Pipeline queued successfully",
            projectId: project._id
        });

    } catch (err) {
        console.error("❌ Error running pipeline:", err);
        return res.status(500).json({ success: false, message: "Error running pipeline" });
    }
};

// ========================================================================
// STOP PIPELINE
// ========================================================================
exports.stopPipeline = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project)
            return res.status(404).json({ success: false, message: "Project not found" });

        if (stopPipelineProcess) {
            stopPipelineProcess(project._id);
        }

        project.status = "failed";
        project.addLog(`⏹️ Pipeline stopped by ${req.user.name}`);
        await project.save();

        return res.json({
            success: true,
            message: "Pipeline stopped",
            projectId: project._id
        });

    } catch (err) {
        console.error("❌ Error stopping pipeline:", err);
        return res.status(500).json({ success: false, message: "Error stopping pipeline" });
    }
};

// ========================================================================
// GET PIPELINE LOGS
// ========================================================================
exports.getPipelineLogs = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project)
            return res.status(404).json({ success: false, message: "Project not found" });

        if (req.user.role === "student" && project.student.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: "Access denied" });
        }

        // Get current run logs
        const currentLogs = project.getCurrentLogs();
        const logs = currentLogs
            ? currentLogs.split("\n").filter(l => l.trim())
            : [];

        return res.json({
            success: true,
            projectId: req.params.id,
            projectName: project.name,
            status: project.status,
            currentRunNumber: project.currentRunNumber,
            totalRuns: project.pipelineRuns ? project.pipelineRuns.length : 0,
            logs,
            allRuns: project.getAllRuns().map(run => ({
                runNumber: run.runNumber,
                status: run.status,
                startedAt: run.startedAt,
                completedAt: run.completedAt,
                duration: run.completedAt ? Math.round((run.completedAt - run.startedAt) / 1000) : null
            })),
            updatedAt: project.updatedAt
        });

    } catch (err) {
        console.error("❌ Error getting logs:", err);
        return res.status(500).json({
            success: false,
            message: "Error getting logs",
            error: err.message
        });
    }
};

// ========================================================================
// ADD OR UPDATE FEEDBACK (Staff/Admin only)
// ========================================================================
exports.addFeedback = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project)
            return res.status(404).json({ success: false, message: "Project not found" });

        const { verdict, categories, comment } = req.body;

        // Create feedback object
        project.feedback = {
            verdict,
            categories: categories || [],
            comment,
            reviewer: req.user.id,
            reviewedAt: new Date()
        };

        await project.save();

        return res.json({
            success: true,
            message: "Feedback added successfully",
            feedback: project.feedback
        });

    } catch (err) {
        console.error("❌ Error adding feedback:", err);
        return res.status(500).json({
            success: false,
            message: "Error adding feedback",
            error: err.message
        });
    }
};

// ========================================================================
// GET FEEDBACK (Student - own project, Staff/Admin - any)
// ========================================================================
exports.getFeedback = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('feedback.reviewer', 'name email role');

        if (!project)
            return res.status(404).json({ success: false, message: "Project not found" });

        // Students can only view feedback for their own projects
        if (req.user.role === "student" && project.student.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: "Access denied" });
        }

        // Return feedback (or null if none exists)
        return res.json({
            success: true,
            feedback: project.feedback || null,
            hasFeedback: !!project.feedback && !!project.feedback.verdict
        });

    } catch (err) {
        console.error("❌ Error getting feedback:", err);
        return res.status(500).json({
            success: false,
            message: "Error getting feedback",
            error: err.message
        });
    }
};

// ========================================================================
// DELETE FEEDBACK (Staff/Admin only)
// ========================================================================
exports.deleteFeedback = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project)
            return res.status(404).json({ success: false, message: "Project not found" });

        // Remove feedback
        project.feedback = undefined;
        await project.save();

        return res.json({
            success: true,
            message: "Feedback deleted successfully"
        });

    } catch (err) {
        console.error("❌ Error deleting feedback:", err);
        return res.status(500).json({
            success: false,
            message: "Error deleting feedback",
            error: err.message
        });
    }
};

// ========================================================================
// GET NOTEBOOK PREVIEW (Read-only HTML)
// ========================================================================
exports.getNotebookPreview = async (req, res) => {
    const fs = require('fs');
    const path = require('path');
    const os = require('os');
    const { exec } = require('child_process');
    const util = require('util');
    const execPromise = util.promisify(exec);

    try {
        const project = await Project.findById(req.params.id);

        if (!project)
            return res.status(404).json({ success: false, message: "Project not found" });

        // Check permissions
        if (req.user.role === "student" && project.student.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: "Access denied" });
        }

        // Only for ml-notebook projects
        if (project.type !== 'ml-notebook') {
            return res.status(400).json({ 
                success: false, 
                message: "This project is not a notebook" 
            });
        }

        // Create temp directory and clone repo
        const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), `nb-preview-${project._id}-`));
        
        try {
            // Clone the repository
            const token = process.env.GITHUB_TOKEN || null;
            const repoLink = token ? project.repoLink.replace("https://", `https://${token}@`) : project.repoLink;
            
            await execPromise(`git clone --depth=1 "${repoLink}" src`, { cwd: tempDir, timeout: 60000 });
            
            const repoDir = path.join(tempDir, 'src');

            // Find first .ipynb file
            let notebookPath = null;
            const findNotebook = (dir, depth = 0) => {
                if (depth > 3 || notebookPath) return;
                
                const items = fs.readdirSync(dir);
                for (const item of items) {
                    if (['.git', 'node_modules', '__pycache__'].includes(item)) continue;
                    
                    const full = path.join(dir, item);
                    const stat = fs.statSync(full);
                    
                    if (stat.isFile() && item.endsWith('.ipynb')) {
                        notebookPath = full;
                        return;
                    }
                    
                    if (stat.isDirectory() && depth < 3) {
                        findNotebook(full, depth + 1);
                    }
                }
            };

            findNotebook(repoDir);

            if (!notebookPath) {
                // Cleanup
                fs.rmSync(tempDir, { recursive: true, force: true });
                return res.status(404).json({ 
                    success: false, 
                    message: "No notebook file found in repository" 
                });
            }

            // Convert to HTML using nbconvert
            const { stdout, stderr } = await execPromise(
                `jupyter nbconvert "${notebookPath}" --to html --stdout`,
                { maxBuffer: 1024 * 1024 * 10, timeout: 30000 } // 10MB buffer, 30s timeout
            );

            // Cleanup temp directory
            fs.rmSync(tempDir, { recursive: true, force: true });

            // Sanitize HTML (remove dangerous scripts)
            let html = stdout;
            
            // Remove script tags
            html = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
            
            // Remove event handlers
            html = html.replace(/on\w+\s*=\s*["'][^"']*["']/gi, '');
            
            // Add security headers
            const safeHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'self' 'unsafe-inline' data:; script-src 'none';">
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            padding: 20px;
            max-width: 1200px;
            margin: 0 auto;
        }
        .notebook-banner {
            background: #f0f7ff;
            border: 2px solid #3b82f6;
            border-radius: 8px;
            padding: 15px;
            margin-bottom: 20px;
            text-align: center;
        }
        .notebook-banner h3 {
            margin: 0 0 5px 0;
            color: #1e40af;
        }
        .notebook-banner p {
            margin: 0;
            color: #64748b;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="notebook-banner">
        <h3>📓 Notebook Preview (Read-only)</h3>
        <p>Execution is disabled. This is a static view of the notebook.</p>
    </div>
    ${html}
</body>
</html>`;

            return res.json({
                success: true,
                html: safeHtml,
                notebookName: path.basename(notebookPath)
            });

        } catch (execErr) {
            // Cleanup on error
            if (fs.existsSync(tempDir)) {
                fs.rmSync(tempDir, { recursive: true, force: true });
            }
            
            // Check if nbconvert is not installed
            if (execErr.message.includes('jupyter') || execErr.message.includes('nbconvert')) {
                return res.status(500).json({
                    success: false,
                    message: "Notebook preview not available. Server configuration required.",
                    details: "nbconvert is not installed on the server"
                });
            }

            throw execErr;
        }

    } catch (err) {
        console.error("❌ Error generating notebook preview:", err);
        return res.status(500).json({
            success: false,
            message: "Error generating notebook preview",
            error: err.message
        });
    }
};
