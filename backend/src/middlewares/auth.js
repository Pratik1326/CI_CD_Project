const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ==================== MAIN AUTHENTICATION MIDDLEWARE ====================
const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                success: false,
                message: 'Access denied. No token provided.',
                code: 'NO_TOKEN'
            });
        }

        const token = authHeader.split(' ')[1];
        
        if (!token || token === 'null' || token === 'undefined') {
            return res.status(401).json({ 
                success: false,
                message: 'Access denied. Invalid token format.',
                code: 'INVALID_FORMAT'
            });
        }

        let decoded;
        try {
            decoded = jwt. verify(token, process.env. JWT_SECRET);
        } catch (jwtError) {
            if (jwtError.name === 'TokenExpiredError') {
                return res.status(401).json({ 
                    success: false,
                    message:  'Token expired. Please login again.',
                    code: 'TOKEN_EXPIRED'
                });
            }
            if (jwtError.name === 'JsonWebTokenError') {
                return res.status(401).json({ 
                    success: false,
                    message: 'Invalid token. Please login again.',
                    code: 'INVALID_TOKEN'
                });
            }
            throw jwtError;
        }

        const user = await User.findById(decoded.id).select('-password');
        
        if (!user) {
            return res.status(401).json({ 
                success: false,
                message: 'User not found.  Account may have been deleted.',
                code: 'USER_NOT_FOUND'
            });
        }

        req.user = {
            id: user._id. toString(),
            name: user. name,
            email: user. email,
            role: user. role
        };
        
        next();
    } catch (err) {
        console.error('❌ Auth middleware error:', err);
        res.status(401).json({ 
            success: false,
            message: 'Authentication failed',
            code: 'AUTH_ERROR',
            error: process.env.NODE_ENV === 'development' ? err. message :  undefined
        });
    }
};

// ==================== ROLE-BASED AUTHORIZATION MIDDLEWARE ====================
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ 
                success: false,
                message:  'Authentication required',
                code: 'NOT_AUTHENTICATED'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                success: false,
                message:  `Access denied. Required role: ${roles.join(' or ')}`,
                code: 'INSUFFICIENT_PERMISSIONS',
                requiredRoles: roles,
                userRole: req.user.role
            });
        }

        next();
    };
};

// ==================== OPTIONAL AUTHENTICATION (for public routes) ====================
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req. headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            req.user = null;
            return next();
        }

        const token = authHeader. split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password');
        
        if (user) {
            req.user = {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role
            };
        } else {
            req.user = null;
        }
        
        next();
    } catch (err) {
        req.user = null;
        next();
    }
};

// ==================== BACKWARD COMPATIBILITY (OLD NAME) ====================
const auth = protect;
const requireRole = authorize;

// ==================== EXPORTS ====================
module.exports = {
    protect,        // ✅ NEW: Primary auth middleware
    authorize,      // ✅ NEW: Role-based authorization
    auth,           // ✅ OLD: Backward compatible
    requireRole,    // ✅ OLD: Backward compatible
    optionalAuth    // ✅ Optional auth for public routes
};