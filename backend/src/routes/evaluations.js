const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middlewares/auth');
const evaluationController = require('../controllers/evaluationController');

// Teacher routes
router.post('/', protect, authorize('staff', 'admin'), evaluationController.createEvaluation);
router.put('/:id', protect, authorize('staff', 'admin'), evaluationController.updateEvaluation);
router.delete('/:id', protect, authorize('staff', 'admin'), evaluationController.deleteEvaluation);
router.get('/:id/submissions', protect, authorize('staff', 'admin'), evaluationController.getEvaluationSubmissions);
router.post('/submissions/:submissionId/marks', protect, authorize('staff', 'admin'), evaluationController.assignMarks);
router.get('/:id/report', protect, authorize('staff', 'admin'), evaluationController.downloadEvaluationReport);

// Student routes
router.post('/submit', protect, authorize('student'), evaluationController.submitToEvaluation);
router.get('/my-submissions', protect, authorize('student'), evaluationController.getMySubmissions);

// Common routes (both roles)
router.get('/', protect, evaluationController.getEvaluations);
router.get('/:id', protect, evaluationController.getEvaluationById);

module.exports = router;
