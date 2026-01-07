const Evaluation = require('../models/Evaluation');
const EvaluationSubmission = require('../models/EvaluationSubmission');
const Project = require('../models/Project');
const User = require('../models/User');
const { Parser } = require('json2csv');

// Create a new evaluation (Teacher only)
exports.createEvaluation = async (req, res) => {
  try {
    const { name, maxMarks, description, status } = req.body;

    if (!name || !maxMarks) {
      return res.status(400).json({ error: 'Name and maxMarks are required' });
    }

    if (maxMarks <= 0) {
      return res.status(400).json({ error: 'Maximum marks must be greater than 0' });
    }

    const evaluation = new Evaluation({
      name,
      maxMarks,
      description,
      status: status || 'Open',
      teacher: req.user.id
    });

    await evaluation.save();
    res.status(201).json(evaluation);
  } catch (error) {
    console.error('Error creating evaluation:', error);
    res.status(500).json({ error: 'Failed to create evaluation' });
  }
};

// Get all evaluations
exports.getEvaluations = async (req, res) => {
  try {
    const query = req.user.role === 'teacher' 
      ? { teacher: req.user.id } 
      : {}; // Students see all evaluations

    const evaluations = await Evaluation.find(query)
      .populate('teacher', 'name email')
      .sort({ createdAt: -1 });

    res.json(evaluations);
  } catch (error) {
    console.error('Error fetching evaluations:', error);
    res.status(500).json({ error: 'Failed to fetch evaluations' });
  }
};

// Get a single evaluation by ID
exports.getEvaluationById = async (req, res) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id)
      .populate('teacher', 'name email');

    if (!evaluation) {
      return res.status(404).json({ error: 'Evaluation not found' });
    }

    res.json(evaluation);
  } catch (error) {
    console.error('Error fetching evaluation:', error);
    res.status(500).json({ error: 'Failed to fetch evaluation' });
  }
};

// Update an evaluation (Teacher only)
exports.updateEvaluation = async (req, res) => {
  try {
    const { name, maxMarks, description, status } = req.body;
    const evaluation = await Evaluation.findById(req.params.id);

    if (!evaluation) {
      return res.status(404).json({ error: 'Evaluation not found' });
    }

    // Ensure only the creator can update
    if (evaluation.teacher.toString() !== req.user.id.toString()) {
      return res.status(403).json({ error: 'Not authorized to update this evaluation' });
    }

    if (name) evaluation.name = name;
    if (maxMarks) {
      if (maxMarks <= 0) {
        return res.status(400).json({ error: 'Maximum marks must be greater than 0' });
      }
      evaluation.maxMarks = maxMarks;
    }
    if (description !== undefined) evaluation.description = description;
    if (status) evaluation.status = status;

    await evaluation.save();
    res.json(evaluation);
  } catch (error) {
    console.error('Error updating evaluation:', error);
    res.status(500).json({ error: 'Failed to update evaluation' });
  }
};

// Delete an evaluation (Teacher only)
exports.deleteEvaluation = async (req, res) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id);

    if (!evaluation) {
      return res.status(404).json({ error: 'Evaluation not found' });
    }

    // Ensure only the creator can delete
    if (evaluation.teacher.toString() !== req.user.id.toString()) {
      return res.status(403).json({ error: 'Not authorized to delete this evaluation' });
    }

    // Delete all associated submissions
    await EvaluationSubmission.deleteMany({ evaluation: req.params.id });
    
    await Evaluation.findByIdAndDelete(req.params.id);
    res.json({ message: 'Evaluation and associated submissions deleted successfully' });
  } catch (error) {
    console.error('Error deleting evaluation:', error);
    res.status(500).json({ error: 'Failed to delete evaluation' });
  }
};

// Submit a project to an evaluation (Student only)
exports.submitToEvaluation = async (req, res) => {
  try {
    const { evaluationId, projectId } = req.body;

    if (!evaluationId || !projectId) {
      return res.status(400).json({ error: 'Evaluation ID and Project ID are required' });
    }

    // Check if evaluation exists and is open
    const evaluation = await Evaluation.findById(evaluationId);
    if (!evaluation) {
      return res.status(404).json({ error: 'Evaluation not found' });
    }

    if (evaluation.status !== 'Open') {
      return res.status(400).json({ error: 'This evaluation is not open for submissions' });
    }

    // Check if project exists and belongs to the student
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    if (project.student.toString() !== req.user.id.toString()) {
      return res.status(403).json({ error: 'Not authorized to submit this project' });
    }

    // Check if already submitted
    const existingSubmission = await EvaluationSubmission.findOne({
      evaluation: evaluationId,
      student: req.user.id
    });

    if (existingSubmission) {
      return res.status(400).json({ error: 'You have already submitted to this evaluation' });
    }

    // Create submission
    const submission = new EvaluationSubmission({
      evaluation: evaluationId,
      student: req.user.id,
      project: projectId
    });

    await submission.save();
    res.status(201).json(submission);
  } catch (error) {
    console.error('Error submitting to evaluation:', error);
    res.status(500).json({ error: 'Failed to submit to evaluation' });
  }
};

// Get submissions for an evaluation (Teacher view)
exports.getEvaluationSubmissions = async (req, res) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id);

    if (!evaluation) {
      return res.status(404).json({ error: 'Evaluation not found' });
    }

    // Ensure only the teacher who created the evaluation can view submissions
    if (req.user.role === 'teacher' && evaluation.teacher.toString() !== req.user.id.toString()) {
      return res.status(403).json({ error: 'Not authorized to view these submissions' });
    }

    const submissions = await EvaluationSubmission.find({ evaluation: req.params.id })
      .populate('student', 'name email rollNumber')
      .populate('project', 'name githubUrl status type')
      .sort({ submittedAt: -1 });

    res.json(submissions);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
};

// Get student's submissions (Student view)
exports.getMySubmissions = async (req, res) => {
  try {
    const submissions = await EvaluationSubmission.find({ student: req.user.id })
      .populate('evaluation', 'name maxMarks status description')
      .populate('project', 'name githubUrl status type')
      .sort({ submittedAt: -1 });

    res.json(submissions);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ error: 'Failed to fetch your submissions' });
  }
};

// Assign marks to a submission (Teacher only)
exports.assignMarks = async (req, res) => {
  try {
    const { marks, remarks } = req.body;
    const submissionId = req.params.submissionId;

    if (marks === undefined || marks === null) {
      return res.status(400).json({ error: 'Marks are required' });
    }

    const submission = await EvaluationSubmission.findById(submissionId)
      .populate('evaluation');

    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    // Ensure only the teacher who created the evaluation can assign marks
    if (submission.evaluation.teacher.toString() !== req.user.id.toString()) {
      return res.status(403).json({ error: 'Not authorized to grade this submission' });
    }

    // Validate marks
    if (marks < 0 || marks > submission.evaluation.maxMarks) {
      return res.status(400).json({ 
        error: `Marks must be between 0 and ${submission.evaluation.maxMarks}` 
      });
    }

    submission.marks = marks;
    submission.remarks = remarks || '';
    submission.gradedAt = Date.now();

    await submission.save();
    
    // Populate again for response
    await submission.populate('student', 'name email rollNumber');
    await submission.populate('project', 'projectName githubUrl status');

    res.json(submission);
  } catch (error) {
    console.error('Error assigning marks:', error);
    res.status(500).json({ error: 'Failed to assign marks' });
  }
};

// Download CSV report for an evaluation (Teacher only)
exports.downloadEvaluationReport = async (req, res) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id);

    if (!evaluation) {
      return res.status(404).json({ error: 'Evaluation not found' });
    }

    // Ensure only the teacher who created the evaluation can download report
    if (evaluation.teacher.toString() !== req.user.id.toString()) {
      return res.status(403).json({ error: 'Not authorized to download this report' });
    }

    const submissions = await EvaluationSubmission.find({ evaluation: req.params.id })
      .populate('student', 'name email rollNumber')
      .populate('project', 'projectName githubUrl')
      .sort({ submittedAt: -1 });

    // Prepare data for CSV
    const csvData = submissions.map(sub => ({
      'Student ID': sub.student.rollNumber || sub.student._id,
      'Student Name': sub.student.name,
      'Student Email': sub.student.email,
      'Project Name': sub.project.name,
      'Evaluation Name': evaluation.name,
      'Marks': sub.marks !== null ? sub.marks : 'Not Graded',
      'Maximum Marks': evaluation.maxMarks,
      'Remarks': sub.remarks || '',
      'Submission Timestamp': sub.submittedAt.toISOString(),
      'Evaluation Timestamp': sub.gradedAt ? sub.gradedAt.toISOString() : 'Not Graded'
    }));

    const parser = new Parser();
    const csv = parser.parse(csvData);

    res.header('Content-Type', 'text/csv; charset=utf-8');
    res.header('Content-Disposition', `attachment; filename="${evaluation.name.replace(/\s+/g, '_')}_Report.csv"`);
    res.send('\uFEFF' + csv); // UTF-8 BOM for Excel compatibility
  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({ error: 'Failed to generate report' });
  }
};
