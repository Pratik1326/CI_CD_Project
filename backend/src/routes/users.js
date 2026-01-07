const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect, authorize } = require('../middlewares/auth');

// ==================== VALIDATION RULES ====================

const registerValidation = [
    body('name').trim().isLength({ min: 3 }).withMessage('Name must be at least 3 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Invalid email address'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['student', 'staff', 'admin']).withMessage('Invalid role')
];

const loginValidation = [
    body('email').isEmail().normalizeEmail().withMessage('Invalid email address'),
    body('password').notEmpty().withMessage('Password is required')
];

// ==================== PUBLIC ROUTES ====================

// Register new user
router.post('/register', registerValidation, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, message: errors.array()[0].msg });
        }

        const { name, email, password, role } = req.body;

        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ success: false, message: 'User already exists with this email' });
        }

        user = new User({ name, email, password, role: role || 'student' });
        await user.save();

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.status(201).json({
            success: true,
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role }
        });

    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ success: false, message: 'Server error during registration' });
    }
});

// Login user
router.post('/login', loginValidation, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, message: errors.array()[0].msg });
        }

        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ success: false, message: 'Invalid email or password' });

        const isMatch = await user.comparePassword(password);
        if (!isMatch) return res.status(400).json({ success: false, message: 'Invalid email or password' });

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.json({
            success: true,
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role }
        });

    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ success: false, message: 'Server error during login' });
    }
});

// ==================== PROTECTED ROUTES ====================

// Verify token → `/api/users/verify`
router.get('/verify', protect, async (req, res) => {
    res.json({ success: true, user: req.user });
});

// Get current user profile -> `/api/users/me`
router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        res.json({ success: true, user });

    } catch (err) {
        console.error('Get me error:', err);
        res.status(500).json({ success: false, message: 'Cannot fetch user profile' });
    }
});

// Update profile (current user) → `/api/users/profile`
router.put('/profile', protect, async (req, res) => {
    try {
        const updates = req.body;
        delete updates.role; // Prevent role change from this endpoint
        delete updates.password; // Prevent accidental password overwrite

        const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).select('-password');

        res.json({ success: true, message: 'Profile updated', user });

    } catch (err) {
        console.error('Profile update error:', err);
        res.status(500).json({ success: false, message: 'Failed to update profile' });
    }
});

// Get all users (Admin/Staff only)
router.get('/', protect, authorize('admin', 'staff'), async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });

        res.json({ success: true, count: users.length, users });

    } catch (err) {
        console.error('Get users error:', err);
        res.status(500).json({ success: false, message: 'Cannot fetch users' });
    }
});

// Get user by ID (Admin/Staff only)
router.get('/:id', protect, authorize('admin', 'staff'), async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        res.json({ success: true, user });

    } catch (err) {
        console.error('Get user error:', err);
        res.status(500).json({ success: false, message: 'Cannot fetch user' });
    }
});

// Update user (Admin only)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const { name, email, role } = req.body;

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        if (name) user.name = name;
        if (email) user.email = email;
        if (role) user.role = role;

        await user.save();

        res.json({
            success: true,
            message: 'User updated successfully',
            user: { id: user._id, name: user.name, email: user.email, role: user.role }
        });

    } catch (err) {
        console.error('Update user error:', err);
        res.status(500).json({ success: false, message: 'Failed to update user' });
    }
});

// Delete user (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        if (req.params.id === req.user.id) {
            return res.status(400).json({ success: false, message: 'You cannot delete your own account' });
        }

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        await User.findByIdAndDelete(req.params.id);

        res.json({ success: true, message: 'User deleted successfully' });

    } catch (err) {
        console.error('Delete user error:', err);
        res.status(500).json({ success: false, message: 'Failed to delete user' });
    }
});

module.exports = router;
