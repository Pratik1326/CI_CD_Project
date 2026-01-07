require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const rateLimit = require('express-rate-limit');
const path = require('path');

// Import routes
const userRoutes = require('./routes/users');
const projectRoutes = require('./routes/projects');
const achievementRoutes = require('./routes/achievements');
const evaluationRoutes = require('./routes/evaluations');

const app = express();

// ==================== SECURITY MIDDLEWARE ====================
app.use(helmet({
    contentSecurityPolicy: false, // Allow external resources for development
    crossOriginEmbedderPolicy:  false
}));
app.use(mongoSanitize());
app.use(xss());

// ==================== CORS CONFIGURATION ====================
const corsOptions = {
    origin:  function (origin, callback) {
        const allowedOrigins = process.env.CORS_ORIGINS?.split(',') || [
            'http://localhost:3000',
            'http://localhost:5173',
            'http://localhost:5174'
        ];
        
        // Allow requests with no origin (like mobile apps or Postman)
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// ==================== BODY PARSERS (MOVED BEFORE RATE LIMITERS) ====================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit:  '10mb' }));

// ==================== RATE LIMITING ====================
// General API rate limiter
const limiter = rateLimit({
    windowMs: (process.env. RATE_LIMIT_WINDOW_MINUTES || 15) * 60 * 1000,
    max: process.env.RATE_LIMIT_MAX_REQUESTS || 100,
    message: {
        success: false,
        message: 'Too many requests from this IP, please try again later.',
        code: 'RATE_LIMIT_EXCEEDED'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => process.env.NODE_ENV === 'development'
});
app.use('/api/', limiter);

// Auth-specific rate limiter (DISABLED FOR DEVELOPMENT)
const authLimiter = rateLimit({
    windowMs: (process.env.LOGIN_RATE_LIMIT_WINDOW_MINUTES || 15) * 60 * 1000,
    max: process.env.LOGIN_RATE_LIMIT_MAX || 50, // Increased from 5 to 50
    message: {
        success: false,
        message: 'Too many login attempts from this IP, please try again after 15 minutes.',
        code: 'AUTH_RATE_LIMIT_EXCEEDED'
    },
    skipSuccessfulRequests: true,
    skip: (req) => process.env.NODE_ENV === 'development' // Will skip in development
});
// Commented out for now to avoid blocking during development
// app.use('/api/users/login', authLimiter);
// app.use('/api/users/register', authLimiter);

// ==================== LOGGING ====================
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
} else {
    app.use(morgan('combined'));
}

// ==================== MONGODB CONNECTION ====================
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('✅ MongoDB connected successfully');
        console.log(`📊 Database: ${mongoose.connection.name}`);
        
        // Recover stuck projects after DB connection is ready
        const { recoverStuckProjects } = require('./pipeline/pipelineRunner');
        recoverStuckProjects();
    })
    .catch(err => {
        console.error('❌ MongoDB connection error:', err. message);
        process.exit(1);
    });

// MongoDB error handling
mongoose.connection.on('error', err => {
    console.error('❌ MongoDB runtime error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.warn('⚠️  MongoDB disconnected');
});

// ==================== STATIC FILES (for uploads) ====================
app.use('/uploads', express.static(path. join(__dirname, '../uploads')));

// ==================== API ROUTES ====================
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/evaluations', evaluationRoutes);

// ==================== HEALTH CHECK ====================
app.get('/', (req, res) => {
    res.json({ 
        success: true,
        message: '🚀 CI/CD Platform API',
        version: '1.0.0',
        status: 'running',
        timestamp:  new Date().toISOString(),
        environment: process.env. NODE_ENV || 'development'
    });
});

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        status: 'healthy',
        uptime: process. uptime(),
        timestamp: new Date().toISOString(),
        database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
});

// ==================== 404 HANDLER ====================
app.use((req, res) => {
    res.status(404).json({ 
        success: false,
        message: 'Route not found',
        path: req.originalUrl,
        method: req.method
    });
});

// ==================== GLOBAL ERROR HANDLER ====================
app.use((err, req, res, next) => {
    console.error('❌ Error:', err.stack);
    
    // Mongoose validation error
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            message: 'Validation Error',
            errors: Object.values(err.errors).map(e => e.message)
        });
    }
    
    // Mongoose cast error (invalid ObjectId)
    if (err.name === 'CastError') {
        return res.status(400).json({
            success: false,
            message: 'Invalid ID format'
        });
    }
    
    // Mongoose duplicate key error
    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern)[0];
        return res. status(400).json({
            success: false,
            message:  `${field} already exists`
        });
    }
    
    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            success: false,
            message: 'Invalid token'
        });
    }
    
    if (err. name === 'TokenExpiredError') {
        return res.status(401).json({
            success: false,
            message: 'Token expired'
        });
    }
    
    // Default error
    res.status(err.status || 500).json({ 
        success: false,
        message: process.env.NODE_ENV === 'development' ?  err.message : 'Internal server error',
        error: process. env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

// ==================== GRACEFUL SHUTDOWN ====================
process.on('SIGTERM', async () => {
    console.log('👋 SIGTERM received, closing server gracefully...');
    try {
        await mongoose.connection.close();
        console.log('✅ MongoDB connection closed');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error closing MongoDB:', err);
        process.exit(1);
    }
});

process.on('SIGINT', async () => {
    console.log('👋 SIGINT received, closing server gracefully...');
    try {
        await mongoose.connection.close();
        console.log('✅ MongoDB connection closed');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error closing MongoDB:', err);
        process.exit(1);
    }
});

// ==================== START SERVER ====================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log('='. repeat(50));
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🔒 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 CORS enabled for:  ${process.env.CORS_ORIGINS || 'localhost:3000, localhost:5173'}`);
    const baseURL = process.env.PUBLIC_BASE_URL || 'http://localhost';
    console.log(`📁 API Base URL: ${baseURL}:${PORT}/api`);
    console.log('='. repeat(50));
});

module.exports = app;