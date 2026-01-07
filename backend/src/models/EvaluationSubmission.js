const mongoose = require('mongoose');

const evaluationSubmissionSchema = new mongoose.Schema({
  evaluation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Evaluation',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  marks: {
    type: Number,
    default: null,
    min: 0
  },
  remarks: {
    type: String,
    trim: true,
    default: ''
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  gradedAt: {
    type: Date,
    default: null
  }
});

// Ensure one submission per student per evaluation
evaluationSubmissionSchema.index({ evaluation: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('EvaluationSubmission', evaluationSubmissionSchema);
