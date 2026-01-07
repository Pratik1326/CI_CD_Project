const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    student: {
        type:  mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 100
    },
    description:  {
        type: String,
        trim: true,
        maxlength: 500
    },
    type: {
        type: String,
        enum: ['web', 'api', 'fullstack', 'static', 'script', 'ml-notebook'],
        default: 'web',
        required: true
    },
    repoLink: {
        type: String,
        required: true,
        trim: true,
        validate: {
            validator: function(v) {
                return /^https?:\/\/(www\.)?github\.com\/.+/.test(v);
            },
            message: 'Must be a valid GitHub repository URL'
        }
    },
    zipFilePath: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['queued', 'cloning', 'building', 'deploying', 'success', 'failed'],
        default: 'queued',
        index: true
    },
    pipelineRuns: [{
        runNumber: {
            type: Number,
            required: true
        },
        logs: {
            type: String,
            default: ''
        },
        startedAt: {
            type: Date,
            default: Date.now
        },
        completedAt: {
            type: Date
        },
        status: {
            type: String,
            enum: ['queued', 'cloning', 'building', 'deploying', 'success', 'failed']
        }
    }],
    currentRunNumber: {
        type: Number,
        default: 0
    },
    previewURL: {
        type: String,
        trim: true
    },
    buildDuration: {
        type: Number,
        default: 0
    },
    retryCount: {
        type:  Number,
        default: 0,
        min: 0
    },
    lastRunAt: {
        type: Date
    },
    feedback: {
        verdict: {
            type: String,
            enum: ['excellent', 'good', 'needs_improvement', 'not_working'],
            required: false
        },
        categories: [{
            type: String,
            enum: ['code', 'docker', 'database', 'auth', 'ui', 'performance', 'logic']
        }],
        comment: {
            type: String,
            maxlength: 500,
            required: false
        },
        reviewer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        reviewedAt: {
            type: Date
        }
    },
    createdAt:  {
        type: Date,
        default: Date.now,
        index: true
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

projectSchema.index({ student: 1, status: 1 });
projectSchema.index({ student: 1, createdAt: -1 });

projectSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

projectSchema.methods.addLog = function(message) {
    const timestamp = new Date().toLocaleTimeString();
    
    // Find or create current run
    if (!this.pipelineRuns || this.pipelineRuns.length === 0) {
        this.currentRunNumber = 1;
        this.pipelineRuns = [{
            runNumber: 1,
            logs: '',
            startedAt: new Date(),
            status: this.status
        }];
    }
    
    const currentRun = this.pipelineRuns[this.pipelineRuns.length - 1];
    currentRun.logs += `\n[${timestamp}] ${message}`;
    currentRun.status = this.status;
};

projectSchema.methods.startNewRun = function() {
    this.currentRunNumber += 1;
    
    // Keep only last 3 runs
    if (this.pipelineRuns && this.pipelineRuns.length >= 3) {
        this.pipelineRuns = this.pipelineRuns.slice(-2); // Keep last 2, add new one = 3 total
    }
    
    this.pipelineRuns.push({
        runNumber: this.currentRunNumber,
        logs: '',
        startedAt: new Date(),
        status: 'queued'
    });
    
    this.status = 'queued';
    this.addLog('📋 Pipeline queued');
};

projectSchema.methods.updateStage = function(stage) {
    this.status = stage;
    if (this.pipelineRuns && this.pipelineRuns.length > 0) {
        this.pipelineRuns[this.pipelineRuns.length - 1].status = stage;
    }
    
    const stageMessages = {
        'queued': '⏳ Queued - Waiting for pipeline slot',
        'cloning': '📥 Cloning repository from GitHub',
        'building': '🔨 Building Docker image',
        'deploying': '🚀 Deploying container'
    };
    
    if (stageMessages[stage]) {
        this.addLog(stageMessages[stage]);
    }
};

projectSchema.methods.markAsRunning = function() {
    // Check if this is a new run or continuing
    if (this.status === 'queued' || !this.pipelineRuns || this.pipelineRuns.length === 0) {
        if (!this.pipelineRuns || this.pipelineRuns.length === 0) {
            this.startNewRun();
        }
    }
    
    this.updateStage('cloning');
    this.lastRunAt = Date.now();
};

projectSchema. methods.markAsSuccess = function(duration, previewURL) {
    this.status = 'success';
    this.buildDuration = duration;
    if (previewURL) this.previewURL = previewURL;
    
    if (this.pipelineRuns && this.pipelineRuns.length > 0) {
        const currentRun = this.pipelineRuns[this.pipelineRuns.length - 1];
        currentRun.status = 'success';
        currentRun.completedAt = new Date();
    }
    
    this.addLog(`✅ Deployment successful in ${Math.round(duration / 1000)}s`);
};

projectSchema.methods.markAsFailed = function(error) {
    this.status = 'failed';
    this.retryCount += 1;
    
    if (this.pipelineRuns && this.pipelineRuns.length > 0) {
        const currentRun = this.pipelineRuns[this.pipelineRuns.length - 1];
        currentRun.status = 'failed';
        currentRun.completedAt = new Date();
    }
    
    this.addLog(`❌ Deployment failed: ${error}`);
};

projectSchema.methods.getCurrentLogs = function() {
    if (this.pipelineRuns && this.pipelineRuns.length > 0) {
        return this.pipelineRuns[this.pipelineRuns.length - 1].logs;
    }
    return '';
};

projectSchema.methods.getAllRuns = function() {
    return this.pipelineRuns || [];
};

module.exports = mongoose.model('Project', projectSchema);