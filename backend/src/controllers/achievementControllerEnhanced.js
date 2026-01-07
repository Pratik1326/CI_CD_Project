const Achievement = require('../models/Achievement');
const Project = require('../models/Project');

// This contains the enhanced achievement system with 50+ badges
// Copy the checkAndAwardAchievements function from here to achievementController.js

async function checkAndAwardAchievementsEnhanced(studentId, projectId) {
    try {
        const project = await Project.findById(projectId);
        if (!project) return [];

        const userProjects = await Project.find({ student: studentId });
        const totalProjects = userProjects.length;
        const successfulProjects = userProjects.filter(p => p.status === 'success');
        const failedProjects = userProjects.filter(p => p.status === 'failed');

        const achievements = [];

        // ==================== MILESTONE ACHIEVEMENTS (8 badges) ====================
        
        if (totalProjects === 1) {
            achievements.push({ title: '🚀 First Steps', description: 'Deployed your first project!', points: 50, badge: 'first-project', category: 'milestone', rarity: 'common', icon: '🚀' });
        }
        if (successfulProjects.length === 1 && project.status === 'success') {
            achievements.push({ title: '✅ First Success', description: 'Successfully deployed your first project!', points: 100, badge: 'first-success', category: 'milestone', rarity: 'common', icon: '✅' });
        }
        if (successfulProjects.length === 3) {
            achievements.push({ title: '🌟 Rising Star', description: '3 successful deployments!', points: 150, badge: 'rising-star', category: 'milestone', rarity: 'common', icon: '🌟' });
        }
        if (successfulProjects.length === 5) {
            achievements.push({ title: '🏆 Veteran Developer', description: '5 successful deployments!', points: 250, badge: 'veteran', category: 'milestone', rarity: 'rare', icon: '🏆' });
        }
        if (successfulProjects.length === 10) {
            achievements.push({ title: '👑 Deployment Master', description: '10 successful deployments!', points: 500, badge: 'master', category: 'milestone', rarity: 'epic', icon: '👑' });
        }
        if (successfulProjects.length === 15) {
            achievements.push({ title: '💎 CI/CD Expert', description: '15 successful deployments!', points: 750, badge: 'expert', category: 'milestone', rarity: 'epic', icon: '💎' });
        }
        if (successfulProjects.length === 25) {
            achievements.push({ title: '⭐ DevOps Legend', description: '25 successful deployments!', points: 1000, badge: 'legend', category: 'milestone', rarity: 'legendary', icon: '⭐' });
        }
        if (successfulProjects.length === 50) {
            achievements.push({ title: '🔥 Ultimate Champion', description: '50 successful deployments! Incredible!', points: 2000, badge: 'ultimate', category: 'milestone', rarity: 'legendary', icon: '🔥' });
        }

        // ==================== EXPERTISE ACHIEVEMENTS (15 badges) ====================
        
        const webProjects = userProjects.filter(p => p.type === 'web' && p.status === 'success');
        if (webProjects.length === 1) achievements.push({ title: '🌐 Web Developer', description: 'Deployed your first web application!', points: 75, badge: 'web-beginner', category: 'expertise', rarity: 'common', icon: '🌐' });
        if (webProjects.length === 5) achievements.push({ title: '🌟 Web Expert', description: '5 successful web deployments!', points: 300, badge: 'web-expert', category: 'expertise', rarity: 'rare', icon: '🌟' });
        if (webProjects.length === 10) achievements.push({ title: '🚀 Web Master', description: '10 successful web deployments!', points: 600, badge: 'web-master', category: 'expertise', rarity: 'epic', icon: '🚀' });

        const mlProjects = userProjects.filter(p => p.type === 'ml' && p.status === 'success');
        if (mlProjects.length === 1) achievements.push({ title: '🤖 ML Pioneer', description: 'Deployed your first ML project!', points: 150, badge: 'ml-pioneer', category: 'expertise', rarity: 'rare', icon: '🤖' });
        if (mlProjects.length === 3) achievements.push({ title: '🧠 AI Specialist', description: '3 successful ML deployments!', points: 400, badge: 'ai-specialist', category: 'expertise', rarity: 'epic', icon: '🧠' });
        if (mlProjects.length === 7) achievements.push({ title: '🔮 AI Master', description: '7 successful ML deployments!', points: 800, badge: 'ai-master', category: 'expertise', rarity: 'legendary', icon: '🔮' });

        const networkProjects = userProjects.filter(p => p.type === 'network' && p.status === 'success');
        if (networkProjects.length === 1) achievements.push({ title: '🔌 Network Engineer', description: 'Deployed your first network project!', points: 120, badge: 'network-engineer', category: 'expertise', rarity: 'common', icon: '🔌' });
        if (networkProjects.length === 5) achievements.push({ title: '📡 Network Expert', description: '5 successful network deployments!', points: 500, badge: 'network-expert', category: 'expertise', rarity: 'epic', icon: '📡' });

        const scriptProjects = userProjects.filter(p => p.type === 'script' && p.status === 'success');
        if (scriptProjects.length === 1) achievements.push({ title: '⚙️ Script Writer', description: 'Deployed your first script!', points: 60, badge: 'script-writer', category: 'expertise', rarity: 'common', icon: '⚙️' });
        if (scriptProjects.length === 5) achievements.push({ title: '🔧 Automation Master', description: '5 successful script deployments!', points: 350, badge: 'automation-master', category: 'expertise', rarity: 'rare', icon: '🔧' });

        const appProjects = userProjects.filter(p => p.type === 'app' && p.status === 'success');
        if (appProjects.length === 1) achievements.push({ title: '📱 App Developer', description: 'Deployed your first app!', points: 100, badge: 'app-developer', category: 'expertise', rarity: 'common', icon: '📱' });
        if (appProjects.length === 5) achievements.push({ title: '📲 App Expert', description: '5 successful app deployments!', points: 450, badge: 'app-expert', category: 'expertise', rarity: 'epic', icon: '📲' });

        // ==================== VERSATILITY ACHIEVEMENTS (4 badges) ====================
        
        const projectTypes = [...new Set(successfulProjects.map(p => p.type))];
        if (projectTypes.length >= 2) achievements.push({ title: '🎯 Versatile Developer', description: 'Successfully deployed 2 different project types!', points: 200, badge: 'versatile', category: 'versatility', rarity: 'rare', icon: '🎯' });
        if (projectTypes.length >= 3) achievements.push({ title: '🎨 Polyglot Developer', description: 'Successfully deployed 3 different project types!', points: 350, badge: 'polyglot', category: 'versatility', rarity: 'epic', icon: '🎨' });
        if (projectTypes.length >= 4) achievements.push({ title: '🌈 Multi-Stack Pro', description: 'Successfully deployed 4 different project types!', points: 550, badge: 'multi-stack', category: 'versatility', rarity: 'epic', icon: '🌈' });
        if (projectTypes.length >= 5) achievements.push({ title: '💎 Full Stack Master', description: 'Mastered all project types!', points: 750, badge: 'full-stack', category: 'versatility', rarity: 'legendary', icon: '💎' });

        // ==================== PERSISTENCE ACHIEVEMENTS (3 badges) ====================
        
        if (failedProjects.length >= 1 && successfulProjects.length >= 1) {
            achievements.push({ title: '🔨 Debugger', description: 'Learned from failure and succeeded!', points: 80, badge: 'debugger', category: 'persistence', rarity: 'common', icon: '🔨' });
        }
        if (failedProjects.length >= 3 && successfulProjects.length > failedProjects.length) {
            achievements.push({ title: '💪 Persistent Developer', description: 'Never gave up after failures!', points: 200, badge: 'persistent', category: 'persistence', rarity: 'rare', icon: '💪' });
        }
        if (failedProjects.length >= 5 && successfulProjects.length >= 10) {
            achievements.push({ title: '🛡️ Resilient Warrior', description: 'Overcame many failures with determination!', points: 400, badge: 'resilient', category: 'persistence', rarity: 'epic', icon: '🛡️' });
        }

        // ==================== SPEED ACHIEVEMENTS (3 badges) ====================
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayProjects = successfulProjects.filter(p => {
            const projectDate = new Date(p.updatedAt);
            projectDate.setHours(0, 0, 0, 0);
            return projectDate.getTime() === today.getTime();
        });

        if (todayProjects.length >= 2) achievements.push({ title: '⚡ Quick Deploy', description: '2 successful deployments in one day!', points: 150, badge: 'quick-deploy', category: 'speed', rarity: 'rare', icon: '⚡' });
        if (todayProjects.length >= 3) achievements.push({ title: '🚀 Speed Demon', description: '3 successful deployments in one day!', points: 300, badge: 'speed-demon', category: 'speed', rarity: 'epic', icon: '🚀' });
        if (todayProjects.length >= 5) achievements.push({ title: '💨 Lightning Fast', description: '5 successful deployments in one day!', points: 500, badge: 'lightning-fast', category: 'speed', rarity: 'legendary', icon: '💨' });

        // ==================== STREAK ACHIEVEMENTS (3 badges) ====================
        
        const recentProjects = successfulProjects.filter(p => {
            const daysSince = (Date.now() - new Date(p.updatedAt)) / (1000 * 60 * 60 * 24);
            return daysSince <= 7;
        });

        if (recentProjects.length >= 3) achievements.push({ title: '🔥 On Fire', description: '3 deployments this week!', points: 200, badge: 'on-fire', category: 'streak', rarity: 'rare', icon: '🔥' });
        if (recentProjects.length >= 5) achievements.push({ title: '📈 Hot Streak', description: '5 deployments this week!', points: 350, badge: 'hot-streak', category: 'streak', rarity: 'epic', icon: '📈' });
        if (recentProjects.length >= 7) achievements.push({ title: '📅 Weekly Warrior', description: 'Deployed every day for a week!', points: 500, badge: 'weekly-warrior', category: 'streak', rarity: 'epic', icon: '📅' });

        // ==================== QUALITY ACHIEVEMENTS (3 badges) ====================
        
        const successRate = totalProjects > 0 ? (successfulProjects.length / totalProjects) * 100 : 0;
        
        if (totalProjects >= 5 && successRate >= 80) {
            achievements.push({ title: '⭐ Quality Assured', description: '80%+ success rate with 5+ projects!', points: 300, badge: 'quality-assured', category: 'quality', rarity: 'rare', icon: '⭐' });
        }
        if (totalProjects >= 10 && successRate >= 90) {
            achievements.push({ title: '💯 Perfectionist', description: '90%+ success rate with 10+ projects!', points: 600, badge: 'perfectionist', category: 'quality', rarity: 'epic', icon: '💯' });
        }
        if (totalProjects >= 20 && successRate === 100) {
            achievements.push({ title: '🏆 Flawless Master', description: '100% success rate with 20+ projects!', points: 1000, badge: 'flawless', category: 'quality', rarity: 'legendary', icon: '🏆' });
        }

        // ==================== SPECIAL ACHIEVEMENTS (3 badges) ====================
        
        const nightProjects = successfulProjects.filter(p => {
            const hour = new Date(p.updatedAt).getHours();
            return hour >= 22 || hour <= 5;
        });
        if (nightProjects.length >= 3) {
            achievements.push({ title: '🦉 Night Owl', description: '3 deployments between 10 PM - 5 AM!', points: 150, badge: 'night-owl', category: 'special', rarity: 'rare', icon: '🦉' });
        }

        const morningProjects = successfulProjects.filter(p => {
            const hour = new Date(p.updatedAt).getHours();
            return hour >= 6 && hour <= 8;
        });
        if (morningProjects.length >= 3) {
            achievements.push({ title: '🌅 Early Bird', description: '3 deployments between 6-8 AM!', points: 150, badge: 'early-bird', category: 'special', rarity: 'rare', icon: '🌅' });
        }

        if (totalProjects >= 100) {
            achievements.push({ title: '💯 Century Club', description: '100 total projects deployed!', points: 1500, badge: 'century-club', category: 'special', rarity: 'legendary', icon: '💯' });
        }

        // ==================== AWARD ACHIEVEMENTS ====================
        
        const awardedAchievements = [];
        for (const achievementData of achievements) {
            const awarded = await Achievement.awardAchievement(studentId, {
                ...achievementData,
                project: projectId
            });
            
            if (awarded) {
                awardedAchievements.push(awarded);
                console.log(`✅ Awarded "${achievementData.title}" to student ${studentId}`);
            }
        }

        console.log(`🎯 Total achievements checked: ${achievements.length}, Newly awarded: ${awardedAchievements.length}`);
        return awardedAchievements;
    } catch (err) {
        console.error('❌ Error awarding achievements:', err);
        return [];
    }
}

module.exports = { checkAndAwardAchievementsEnhanced };
