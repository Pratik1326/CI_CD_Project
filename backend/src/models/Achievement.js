const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project'
    },
    title: {
        type:  String,
        required: true,
        trim:  true,
        maxlength:  100
    },
    description: {
        type: String,
        trim: true,
        maxlength: 300
    },
    points: {
        type: Number,
        default:  0,
        min: 0,
        max: 1000,
        required: true
    },
    badge: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        enum: ['project', 'deployment', 'quality', 'collaboration', 'milestone', 'expertise', 'versatility', 'persistence', 'speed', 'streak'],
        default: 'milestone'
    },
    rarity: {
        type: String,
        enum: ['common', 'rare', 'epic', 'legendary'],
        default:  'common'
    },
    icon: {
        type: String,
        default: '🏆'
    },
    awardedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// ==================== INDEXES ====================
// Compound index - ensures each student can only have one of each badge type
achievementSchema.index({ student: 1, badge: 1 }, { unique: true });

// For sorting achievements by date for a specific student
achievementSchema.index({ student: 1, awardedAt: -1 });

// For querying achievements by category
achievementSchema.index({ category: 1 });

// For querying achievements by rarity
achievementSchema.index({ rarity: 1 });

// ==================== STATIC METHODS ====================

/**
 * Get comprehensive stats for a student
 * @param {ObjectId} studentId - The student's ID
 * @returns {Object} Statistics object
 */
achievementSchema.statics.getStudentStats = async function(studentId) {
    const achievements = await this.find({ student: studentId }).sort({ awardedAt: -1 });
    
    const totalPoints = achievements.reduce((sum, ach) => sum + ach.points, 0);
    const totalAchievements = achievements.length;
    
    const byCategory = achievements.reduce((acc, ach) => {
        acc[ach.category] = (acc[ach.category] || 0) + 1;
        return acc;
    }, {});
    
    const byRarity = achievements.reduce((acc, ach) => {
        acc[ach.rarity] = (acc[ach. rarity] || 0) + 1;
        return acc;
    }, {});
    
    const level = calculateLevel(totalPoints);
    const nextLevelPoints = getNextLevelPoints(totalPoints);
    const progress = calculateProgress(totalPoints);
    
    return {
        totalPoints,
        totalAchievements,
        level,
        nextLevelPoints,
        progress,
        byCategory,
        byRarity,
        recentAchievements: achievements. slice(0, 5) // Last 5 achievements
    };
};

/**
 * Check if a student already has a specific achievement
 * @param {ObjectId} studentId - The student's ID
 * @param {String} badge - The badge identifier
 * @returns {Boolean} True if achievement exists
 */
achievementSchema.statics.hasAchievement = async function(studentId, badge) {
    const exists = await this.findOne({ student: studentId, badge });
    return !!exists;
};

/**
 * Award an achievement to a student (prevents duplicates)
 * @param {ObjectId} studentId - The student's ID
 * @param {Object} achievementData - Achievement details
 * @returns {Object} The created achievement or null if already exists
 */
achievementSchema. statics.awardAchievement = async function(studentId, achievementData) {
    try {
        // Check if already awarded
        const exists = await this.hasAchievement(studentId, achievementData.badge);
        if (exists) {
            return null; // Already has this achievement
        }
        
        // Create new achievement
        const achievement = await this.create({
            student: studentId,
            ...achievementData
        });
        
        return achievement;
    } catch (error) {
        if (error.code === 11000) {
            // Duplicate key error - achievement already exists
            return null;
        }
        throw error;
    }
};

/**
 * Get leaderboard of top students by points
 * @param {Number} limit - Number of students to return
 * @returns {Array} Top students with their stats
 */
achievementSchema. statics.getLeaderboard = async function(limit = 10) {
    const leaderboard = await this.aggregate([
        {
            $group: {
                _id: '$student',
                totalPoints: { $sum: '$points' },
                totalAchievements: { $sum: 1 },
                legendary: {
                    $sum: { $cond: [{ $eq: ['$rarity', 'legendary'] }, 1, 0] }
                },
                epic: {
                    $sum:  { $cond: [{ $eq: ['$rarity', 'epic'] }, 1, 0] }
                }
            }
        },
        { $sort: { totalPoints:  -1 } },
        { $limit: limit },
        {
            $lookup: {
                from: 'users',
                localField: '_id',
                foreignField: '_id',
                as: 'student'
            }
        },
        { $unwind: '$student' },
        {
            $project: {
                _id: '$_id',
                studentId: '$_id',
                name: '$student.name',  // Add 'name' field for frontend
                studentName: '$student.name',
                studentEmail: '$student.email',
                totalPoints: 1,
                achievementCount: '$totalAchievements',  // Add alias
                totalAchievements: 1,
                legendary: 1,
                epic: 1,
                level: 1
            }
        }
    ]);
    
    // Add level calculation
    return leaderboard.map(entry => ({
        ... entry,
        level: calculateLevel(entry.totalPoints)
    }));
};

// ==================== INSTANCE METHODS ====================

/**
 * Get a formatted display object for this achievement
 * @returns {Object} Display-friendly achievement data
 */
achievementSchema. methods.toDisplay = function() {
    return {
        id: this._id,
        title: this.title,
        description: this.description,
        badge: this.badge,
        icon: this.icon,
        points: this.points,
        category: this.category,
        rarity: this.rarity,
        awardedAt: this.awardedAt,
        rarityColor: getRarityColor(this.rarity)
    };
};

// ==================== HELPER FUNCTIONS ====================

/**
 * Calculate user level based on total points
 * @param {Number} points - Total points earned
 * @returns {Number} Current level (1-10)
 */
function calculateLevel(points) {
    if (points < 100) return 1;
    if (points < 250) return 2;
    if (points < 500) return 3;
    if (points < 1000) return 4;
    if (points < 2000) return 5;
    if (points < 3500) return 6;
    if (points < 5000) return 7;
    if (points < 7500) return 8;
    if (points < 10000) return 9;
    return 10;
}

/**
 * Calculate points needed for next level
 * @param {Number} points - Current total points
 * @returns {Number} Points needed for next level
 */
function getNextLevelPoints(points) {
    const levels = [100, 250, 500, 1000, 2000, 3500, 5000, 7500, 10000];
    for (let threshold of levels) {
        if (points < threshold) {
            return threshold - points;
        }
    }
    return 0; // Max level reached
}

/**
 * Calculate progress percentage to next level
 * @param {Number} points - Current total points
 * @returns {Number} Progress percentage (0-100)
 */
function calculateProgress(points) {
    const levels = [0, 100, 250, 500, 1000, 2000, 3500, 5000, 7500, 10000];
    const currentLevel = calculateLevel(points);
    
    if (currentLevel >= 10) return 100;
    
    const currentThreshold = levels[currentLevel - 1];
    const nextThreshold = levels[currentLevel];
    const progressPoints = points - currentThreshold;
    const levelRange = nextThreshold - currentThreshold;
    
    return Math.round((progressPoints / levelRange) * 100);
}

/**
 * Get color code for rarity
 * @param {String} rarity - Rarity level
 * @returns {String} Hex color code
 */
function getRarityColor(rarity) {
    const colors = {
        common: '#9CA3AF',    // Gray
        rare: '#3B82F6',      // Blue
        epic: '#8B5CF6',      // Purple
        legendary: '#F59E0B'  // Gold
    };
    return colors[rarity] || colors.common;
}

module.exports = mongoose.model('Achievement', achievementSchema);