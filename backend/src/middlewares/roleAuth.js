const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        message: 'Authentication required',
        code:  'NOT_AUTHENTICATED'
      });
    }

    if (!allowedRoles. includes(req.user.role)) {
      return res.status(403).json({ 
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}`,
        code: 'INSUFFICIENT_PERMISSIONS',
        requiredRoles: allowedRoles,
        userRole: req.user.role
      });
    }

    next();
  };
};

const isStudent = requireRole('student');
const isStaff = requireRole('staff', 'admin');
const isAdmin = requireRole('admin');
const isStaffOrStudent = requireRole('student', 'staff', 'admin');

module.exports = {
  requireRole,
  isStudent,
  isStaff,
  isAdmin,
  isStaffOrStudent
};