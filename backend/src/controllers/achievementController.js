const Achievement = require('../models/Achievement');
const Project = require('../models/Project');

// ==================== GET ACHIEVEMENTS BY STUDENT ====================
exports.getAchievementsByStudent = async (req, res) => {
    try {
        const studentId = req.params. userId || req.user.id;
        
        // Students can only view their own achievements
        if (req.user.role === 'student' && studentId !== req.user.id) {
            return res.status(403).json({ 
                success: false,
                message: 'Access denied' 
            });
        }

        const achievements = await Achievement. find({ student: studentId })
            .populate('project', 'name type status')
            .populate('student', 'name email')
            .sort({ awardedAt: -1 });

        // Get comprehensive stats using model method
        const stats = await Achievement. getStudentStats(studentId);

        res.json({
            success: true,
            achievements:  achievements.map(a => a.toDisplay()),
            stats
        });
    } catch (err) {
        console.error('❌ Error fetching achievements:', err);
        res.status(500).json({ 
            success: false,
            message: 'Failed to fetch achievements', 
            error:  err.message 
        });
    }
};

// ==================== GET MY ACHIEVEMENTS (CURRENT USER) ====================
exports.getMyAchievements = async (req, res) => {
    try {
        req.params.userId = req.user.id;
        return exports.getAchievementsByStudent(req, res);
    } catch (err) {
        console.error('❌ Error fetching my achievements:', err);
        res.status(500).json({ 
            success: false,
            message: 'Failed to fetch achievements', 
            error: err.message 
        });
    }
};

// ==================== GET ALL ACHIEVEMENTS (ADMIN/STAFF) ====================
exports. getAllAchievements = async (req, res) => {
    try {
        const { limit = 50, page = 1, student, category, rarity } = req.query;
        
        const query = {};
        if (student) query.student = student;
        if (category) query.category = category;
        if (rarity) query.rarity = rarity;

        const achievements = await Achievement.find(query)
            .populate('student', 'name email role')
            .populate('project', 'name type')
            .sort({ awardedAt: -1 })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit));

        const total = await Achievement.countDocuments(query);

        res.json({
            success: true,
            achievements,
            pagination: {
                total,
                page:  parseInt(page),
                pages: Math.ceil(total / limit)
            }
        });
    } catch (err) {
        console.error('❌ Error fetching all achievements:', err);
        res.status(500).json({ 
            success: false,
            message: 'Failed to fetch achievements', 
            error: err.message 
        });
    }
};

// ==================== CREATE ACHIEVEMENT (ADMIN/STAFF) ====================
exports. createAchievement = async (req, res) => {
    try {
        const { student, project, title, description, points, badge, category, rarity, icon } = req.body;
        
        // Use model method to prevent duplicates
        const achievement = await Achievement.awardAchievement(student, {
            project,
            title,
            description,
            points,
            badge,
            category,
            rarity,
            icon
        });

        if (!achievement) {
            return res.status(400).json({ 
                success: false,
                message: 'Student already has this achievement' 
            });
        }

        await achievement.populate('student', 'name email');
        if (project) {
            await achievement.populate('project', 'name type');
        }

        res.status(201).json({ 
            success: true,
            message: 'Achievement awarded successfully', 
            achievement:  achievement.toDisplay()
        });
    } catch (err) {
        console.error('❌ Error creating achievement:', err);
        res.status(500).json({ 
            success: false,
            message: 'Failed to create achievement', 
            error: err.message 
        });
    }
};

// ==================== DELETE ACHIEVEMENT (ADMIN) ====================
exports.deleteAchievement = async (req, res) => {
    try {
        const achievement = await Achievement.findById(req.params.id);
        
        if (!achievement) {
            return res.status(404).json({ 
                success: false,
                message: 'Achievement not found' 
            });
        }

        await achievement.deleteOne();

        res.json({ 
            success: true,
            message:  'Achievement deleted successfully' 
        });
    } catch (err) {
        console.error('❌ Error deleting achievement:', err);
        res.status(500).json({ 
            success: false,
            message: 'Failed to delete achievement', 
            error: err.message 
        });
    }
};

// ==================== GET LEADERBOARD ====================
exports.getLeaderboard = async (req, res) => {
    try {
        const { limit = 10 } = req.query;
        const leaderboard = await Achievement. getLeaderboard(parseInt(limit));

        res.json({
            success: true,
            leaderboard
        });
    } catch (err) {
        console.error('❌ Error fetching leaderboard:', err);
        res.status(500).json({ 
            success: false,
            message: 'Failed to fetch leaderboard', 
            error: err.message 
        });
    }
};

// ==================== AUTO-AWARD ACHIEVEMENTS (CALLED BY PIPELINE) ====================
async function checkAndAwardAchievements(studentId, projectId) {
    try {
        const project = await Project.findById(projectId);
        if (!project) return [];

        const userProjects = await Project.find({ student: studentId });
        const successfulProjects = userProjects. filter(p => p.status === 'success');
        const failedProjects = userProjects. filter(p => p.status === 'failed');
        const totalProjects = userProjects.length;

        const achievements = [];

        // ==================== MILESTONE ACHIEVEMENTS ====================
        
        // First Project
        if (totalProjects === 1) {
            achievements.push({
                title: '🚀 First Steps',
                description: 'Deployed your first project!',
                points: 50,
                badge: 'first-project',
                category: 'milestone',
                rarity: 'common',
                icon: '🚀'
            });
        }

        // First Success
        if (successfulProjects.length === 1 && project.status === 'success') {
            achievements.push({
                title: '✅ First Success',
                description: 'Successfully deployed your first project!',
                points: 100,
                badge: 'first-success',
                category: 'milestone',
                rarity: 'common',
                icon: '✅'
            });
        }

        // Veteran (5 successes)
        if (successfulProjects.length === 5) {
            achievements.push({
                title: '🏆 Veteran Developer',
                description: '5 successful deployments!',
                points: 250,
                badge: 'veteran',
                category: 'milestone',
                rarity: 'rare',
                icon: '🏆'
            });
        }

        // Master (10 successes)
        if (successfulProjects.length === 10) {
            achievements.push({
                title: '👑 Deployment Master',
                description: '10 successful deployments!',
                points: 500,
                badge: 'master',
                category: 'milestone',
                rarity: 'epic',
                icon: '👑'
            });
        }

        // Legend (25 successes)
        if (successfulProjects.length === 25) {
            achievements.push({
                title: '⭐ DevOps Legend',
                description:  '25 successful deployments!',
                points: 1000,
                badge: 'legend',
                category: 'milestone',
                rarity: 'legendary',
                icon: '⭐'
            });
        }

        // ==================== EXPERTISE ACHIEVEMENTS ====================
        
        // Web Development
        const webProjects = userProjects. filter(p => p.type === 'web' && p.status === 'success');
        if (webProjects.length === 1) {
            achievements.push({
                title: '🌐 Web Developer',
                description: 'Deployed your first web application! ',
                points: 75,
                badge: 'web-beginner',
                category: 'expertise',
                rarity: 'common',
                icon: '🌐'
            });
        }
        if (webProjects.length === 5) {
            achievements.push({
                title: '🌟 Web Expert',
                description: '5 successful web deployments!',
                points: 300,
                badge: 'web-expert',
                category: 'expertise',
                rarity: 'rare',
                icon: '🌟'
            });
        }

        // Machine Learning
        const mlProjects = userProjects.filter(p => p.type === 'ml' && p.status === 'success');
        if (mlProjects.length === 1) {
            achievements.push({
                title: '🤖 ML Pioneer',
                description: 'Deployed your first ML project!',
                points: 150,
                badge: 'ml-pioneer',
                category: 'expertise',
                rarity: 'rare',
                icon: '🤖'
            });
        }
        if (mlProjects. length === 3) {
            achievements.push({
                title: '🧠 AI Specialist',
                description: '3 successful ML deployments!',
                points: 400,
                badge: 'ai-specialist',
                category: 'expertise',
                rarity:  'epic',
                icon:  '🧠'
            });
        }

        // Network Engineering
        const networkProjects = userProjects.filter(p => p.type === 'network' && p.status === 'success');
        if (networkProjects.length === 1) {
            achievements.push({
                title: '🔌 Network Engineer',
                description:  'Deployed your first network project!',
                points: 120,
                badge: 'network-engineer',
                category: 'expertise',
                rarity:  'common',
                icon:  '🔌'
            });
        }

        // ==================== VERSATILITY ACHIEVEMENTS ====================
        
        const projectTypes = [... new Set(successfulProjects.map(p => p.type))];
        if (projectTypes.length >= 3) {
            achievements. push({
                title: '🎨 Polyglot Developer',
                description: 'Successfully deployed 3 different project types!',
                points: 350,
                badge: 'polyglot',
                category: 'versatility',
                rarity: 'epic',
                icon: '🎨'
            });
        }

        if (projectTypes.length >= 5) {
            achievements.push({
                title: '💎 Full Stack Master',
                description: 'Mastered all project types!',
                points: 750,
                badge: 'full-stack',
                category: 'versatility',
                rarity: 'legendary',
                icon: '💎'
            });
        }

        // ==================== PERSISTENCE ACHIEVEMENTS ====================
        
        if (failedProjects.length >= 3 && successfulProjects.length > failedProjects.length) {
            achievements.push({
                title: '💪 Persistent Debugger',
                description: 'Never gave up after failures!',
                points: 200,
                badge: 'persistent',
                category: 'persistence',
                rarity: 'rare',
                icon: '💪'
            });
        }

        // ==================== SPEED ACHIEVEMENTS ====================
        
        // Same day deployments
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayProjects = successfulProjects.filter(p => {
            const projectDate = new Date(p.updatedAt);
            projectDate.setHours(0, 0, 0, 0);
            return projectDate.getTime() === today.getTime();
        });

        if (todayProjects. length >= 3) {
            achievements.push({
                title: '⚡ Speed Demon',
                description: '3 successful deployments in one day!',
                points: 300,
                badge: 'speed-demon',
                category: 'speed',
                rarity:  'epic',
                icon: '⚡'
            });
        }

        // ==================== STREAK ACHIEVEMENTS ====================
        
        const recentProjects = successfulProjects.filter(p => {
            const daysSince = (Date.now() - new Date(p.updatedAt)) / (1000 * 60 * 60 * 24);
            return daysSince <= 7;
        });

        if (recentProjects.length >= 7) {
            achievements.push({
                title: '📅 Weekly Warrior',
                description: 'Deployed every day for a week!',
                points: 500,
                badge: 'weekly-warrior',
                category: 'streak',
                rarity:  'epic',
                icon: '📅'
            });
        }

        // ==================== AWARD ACHIEVEMENTS ====================
        
        const awardedAchievements = [];
        for (const achievementData of achievements) {
            const awarded = await Achievement.awardAchievement(studentId, {
                ... achievementData,
                project: projectId
            });
            
            if (awarded) {
                awardedAchievements. push(awarded);
                console.log(`✅ Awarded "${achievementData.title}" to student ${studentId}`);
            }
        }

        return awardedAchievements;
    } catch (err) {
        console.error('❌ Error awarding achievements:', err);
        return [];
    }
}

// ==================== EXPORTS ====================
module.exports = {
    getAchievementsByStudent: exports.getAchievementsByStudent,
    getMyAchievements: exports. getMyAchievements,
    getAllAchievements: exports.getAllAchievements,
    createAchievement: exports.createAchievement,
    deleteAchievement: exports.deleteAchievement,
    getLeaderboard: exports. getLeaderboard,
    checkAndAwardAchievements
};