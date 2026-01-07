const express = require('express');
const router = express.Router();
const { param, body, validationResult } = require('express-validator');
const { protect, authorize } = require('../middlewares/auth');
const achievementController = require('../controllers/achievementController');

// ==================== VALIDATION RULES ====================

const validateUserId = [
    param('userId').isMongoId().withMessage('Invalid user ID')
];

const validateAchievementId = [
    param('id').isMongoId().withMessage('Invalid achievement ID')
];

const validateAchievement = [
    body('student').isMongoId().withMessage('Invalid student ID'),
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').optional().trim(),
    body('points').isInt({ min: 0, max: 1000 }).withMessage('Points must be between 0 and 1000'),
    body('category').optional().isIn([
        'milestone',
        'expertise',
        'versatility',
        'persistence',
        'speed',
        'streak'
    ]).withMessage('Invalid category')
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

// ==================== ACHIEVEMENT ROUTES ====================

/**
 * 1️⃣ GET MY ACHIEVEMENTS
 * URL → /api/achievements/my
 */
router.get(
    '/my',
    protect,
    (req, res) => {
        req.params.userId = req.user.id;
        return achievementController.getAchievementsByStudent(req, res);
    }
);


/**
 * 2️⃣ GET ACHIEVEMENTS FOR A SPECIFIC USER
 * URL → /api/achievements/user/:userId
 */
router.get(
    '/user/:userId',
    protect,
    validateUserId,
    validate,
    achievementController.getAchievementsByStudent
);


/**
 * 3️⃣ GET ALL ACHIEVEMENTS (ADMIN + STAFF)
 * URL → /api/achievements/
 */
router.get(
    '/',
    protect,
    authorize('admin', 'staff'),
    achievementController.getAllAchievements
);


/**
 * 4️⃣ CREATE ACHIEVEMENT (ADMIN + STAFF)
 * URL → /api/achievements/
 */
router.post(
    '/',
    protect,
    authorize('admin', 'staff'),
    validateAchievement,
    validate,
    achievementController.createAchievement
);


/**
 * 5️⃣ DELETE ACHIEVEMENT (ADMIN)
 * URL → /api/achievements/:id
 */
router.delete(
    '/:id',
    protect,
    authorize('admin'),
    validateAchievementId,
    validate,
    achievementController.deleteAchievement
);


/**
 * 6️⃣ GET LEADERBOARD
 * URL → /api/achievements/leaderboard
 */
router.get(
    '/leaderboard',
    protect,
    achievementController.getLeaderboard
);

module.exports = router;
