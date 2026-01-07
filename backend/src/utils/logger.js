const fs = require('fs');
const path = require('path');

const LOG_LEVELS = {
  error: 0,
  warn:  1,
  info: 2,
  debug: 3
};

const COLORS = {
  error: '\x1b[31m', // Red
  warn: '\x1b[33m',  // Yellow
  info: '\x1b[36m',  // Cyan
  debug: '\x1b[35m', // Magenta
  reset: '\x1b[0m'
};

class Logger {
  constructor() {
    this.level = process.env.LOG_LEVEL || 'info';
    this. logDir = path.join(__dirname, '../../logs');
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    if (!fs.existsSync(this. logDir)) {
      try {
        fs.mkdirSync(this.logDir, { recursive: true });
      } catch (err) {
        console.error('Failed to create log directory:', err);
      }
    }
  }

  shouldLog(level) {
    return LOG_LEVELS[level] <= LOG_LEVELS[this.level];
  }

  formatMessage(level, message, meta = {}) {
    const timestamp = new Date().toISOString();
    const metaStr = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
    return `[${timestamp}] [${level. toUpperCase()}] ${message}${metaStr}`;
  }

  writeToFile(level, formattedMessage) {
    if (process.env.NODE_ENV === 'test') return;

    const date = new Date().toISOString().split('T')[0];
    const logFile = path.join(this.logDir, `${date}.log`);
    const errorLogFile = path.join(this. logDir, `${date}-error.log`);

    try {
      fs.appendFileSync(logFile, formattedMessage + '\n');
      
      if (level === 'error') {
        fs.appendFileSync(errorLogFile, formattedMessage + '\n');
      }
    } catch (err) {
      console.error('Failed to write to log file:', err);
    }
  }

  log(level, message, meta = {}) {
    if (!this.shouldLog(level)) return;

    const formattedMessage = this.formatMessage(level, message, meta);
    const color = COLORS[level] || COLORS.reset;

    // Console output with colors
    console.log(`${color}${formattedMessage}${COLORS.reset}`);

    // File output
    this.writeToFile(level, formattedMessage);
  }

  error(message, meta = {}) {
    this.log('error', message, meta);
  }

  warn(message, meta = {}) {
    this.log('warn', message, meta);
  }

  info(message, meta = {}) {
    this.log('info', message, meta);
  }

  debug(message, meta = {}) {
    this.log('debug', message, meta);
  }

  // Special method for HTTP requests
  http(req, res, duration) {
    const message = `${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`;
    const meta = {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('user-agent')
    };

    if (res.statusCode >= 500) {
      this.error(message, meta);
    } else if (res.statusCode >= 400) {
      this.warn(message, meta);
    } else {
      this.info(message, meta);
    }
  }

  // Pipeline-specific logging
  pipeline(projectId, status, message, meta = {}) {
    const fullMeta = { projectId, status, ...meta };
    
    if (status === 'failed') {
      this.error(`[Pipeline] ${message}`, fullMeta);
    } else if (status === 'running') {
      this.info(`[Pipeline] ${message}`, fullMeta);
    } else if (status === 'success') {
      this.info(`[Pipeline] ${message}`, fullMeta);
    } else {
      this.debug(`[Pipeline] ${message}`, fullMeta);
    }
  }

  // Achievement logging
  achievement(studentId, achievementTitle, points) {
    this.info(`[Achievement] Awarded:  ${achievementTitle}`, {
      studentId,
      achievement: achievementTitle,
      points
    });
  }

  // Clean old logs (keep last 7 days)
  cleanOldLogs(daysToKeep = 7) {
    try {
      const files = fs.readdirSync(this.logDir);
      const now = Date.now();
      const maxAge = daysToKeep * 24 * 60 * 60 * 1000;

      files.forEach(file => {
        const filePath = path. join(this.logDir, file);
        const stats = fs. statSync(filePath);
        const age = now - stats.mtimeMs;

        if (age > maxAge) {
          fs.unlinkSync(filePath);
          this.info(`Deleted old log file: ${file}`);
        }
      });
    } catch (err) {
      this.error('Failed to clean old logs', { error: err.message });
    }
  }
}

// Singleton instance
const logger = new Logger();

// Clean old logs on startup (only in production)
if (process.env.NODE_ENV === 'production') {
  logger.cleanOldLogs(7);
}

module.exports = logger;