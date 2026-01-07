const express = require("express");
const router = express.Router();
const { body, param, validationResult } = require("express-validator");
const projectController = require("../controllers/projectController");
const { protect, authorize } = require("../middlewares/auth");

// ==================== VALIDATION RULES ====================

// Accept all frontend project types
const allowedTypes = [
  "web",
  "api",
  "fullstack",
  "static",
  "script",
  "ml-notebook"
];

const validateProject = [
  body("name").trim().isLength({ min: 3 }).withMessage("Project name must be at least 3 characters"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("type").isIn(allowedTypes).withMessage("Invalid project type"),
  body("repoLink").optional().isURL().withMessage("Valid repository URL is required")
];

const validateFeedback = [
  body("verdict").isIn(['excellent', 'good', 'needs_improvement', 'not_working']).withMessage("Invalid verdict"),
  body("comment").trim().isLength({ min: 1, max: 500 }).withMessage("Comment must be between 1 and 500 characters"),
  body("categories").optional().isArray().withMessage("Categories must be an array")
];

const validateId = [
  param("id").isMongoId().withMessage("Invalid project ID")
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array()
    });
  }
  next();
};

// ==================== PROJECT ROUTES ====================

// Create new project (Students only)
router.post(
  "/upload",
  protect,
  authorize("student"),
  validateProject,
  validate,
  projectController.createProject
);

// Run pipeline
router.post(
  "/:id/run",
  protect,
  validateId,
  validate,
  projectController.runPipeline
);

// Stop pipeline
router.post(
  "/:id/stop",
  protect,
  validateId,
  validate,
  projectController.stopPipeline
);

// Get pipeline logs
router.get(
  "/:id/logs",
  protect,
  validateId,
  validate,
  projectController.getPipelineLogs
);

// Get all projects (Students see their own; staff/admin see all)
router.get(
  "/",
  protect,
  projectController.getProjects
);

// Get all projects (Admin/Staff) → /api/projects/all
router.get(
  "/all",
  protect,
  authorize("admin", "staff"),
  projectController.getAllProjects
);

// Get single project by ID — FIXED (removed space)
router.get(
  "/:id",
  protect,
  validateId,
  validate,
  projectController.getProjectById
);

// Update project — FIXED
router.put(
  "/:id",
  protect,
  validateId,
  validate,
  projectController.updateProject
);

// Delete project — FIXED
router.delete(
  "/:id",
  protect,
  validateId,
  validate,
  projectController.deleteProject
);

// ==================== FEEDBACK ROUTES ====================

// Add or update feedback (Staff/Admin only)
router.post(
  "/:id/feedback",
  protect,
  authorize("staff", "admin"),
  validateId,
  validateFeedback,
  validate,
  projectController.addFeedback
);

// Get feedback for a project (Student - own project, Staff/Admin - any)
router.get(
  "/:id/feedback",
  protect,
  validateId,
  validate,
  projectController.getFeedback
);

// Delete feedback (Staff/Admin only)
router.delete(
  "/:id/feedback",
  protect,
  authorize("staff", "admin"),
  validateId,
  validate,
  projectController.deleteFeedback
);

// Get notebook preview (Student - own, Staff/Admin - any)
router.get(
  "/:id/notebook-preview",
  protect,
  validateId,
  validate,
  projectController.getNotebookPreview
);

module.exports = router;
