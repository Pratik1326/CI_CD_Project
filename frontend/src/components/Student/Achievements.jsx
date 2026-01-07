import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../config/api';
import LoadingSpinner from '../Shared/LoadingSpinner';
import { Trophy, Award, Star, Target, Zap, TrendingUp, Lock, CheckCircle, Medal, Sparkles } from 'lucide-react';
import { ACHIEVEMENT_BADGES, POLLING_INTERVALS } from '../../utils/constants';

const Achievements = () => {
  const { user } = useAuth();
  const [achievements, setAchievements] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [stats, setStats] = useState({ total: 0, earned: 0, points: 0, rank: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('achievements'); // 'achievements' or 'leaderboard'

  const allAchievements = Object.entries(ACHIEVEMENT_BADGES).map(([id, data]) => ({ id:  id. toLowerCase(), ...data }));

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, POLLING_INTERVALS.ACHIEVEMENTS);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadAchievements(), loadLeaderboard()]);
    } catch (err) {
      setError('Failed to load data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadAchievements = async () => {
    try {
      const data = await api.achievements.getMyAchievements();
      const earnedAchievements = data?. achievements || data || [];
      setAchievements(earnedAchievements);
      calculateStats(earnedAchievements);
    } catch (err) {
      console.error('Failed to load achievements:', err);
    }
  };

  const loadLeaderboard = async () => {
    try {
      const data = await api. achievements.getLeaderboard(10);
      setLeaderboard(data?. leaderboard || data || []);
      const userRank = data?.leaderboard?.findIndex(u => u._id === user.id) + 1;
      if (userRank > 0) setStats(prev => ({ ...prev, rank: userRank }));
    } catch (err) {
      console.error('Failed to load leaderboard:', err);
    }
  };

  const calculateStats = (earnedAchievements) => {
    const totalPoints = earnedAchievements.reduce((sum, ach) => sum + (ach.points || 0), 0);
    setStats(prev => ({ ...prev, total: allAchievements.length, earned: earnedAchievements. length, points: totalPoints }));
  };

  const isAchievementEarned = (achievementId) => {
    return achievements.some(ach => ach.achievementId?. toLowerCase() === achievementId || ach.title?.toLowerCase().includes(achievementId. replace('_', ' ')));
  };

  const getAchievementDate = (achievementId) => {
    const earned = achievements.find(ach => ach.achievementId?.toLowerCase() === achievementId || ach.title?.toLowerCase().includes(achievementId.replace('_', ' ')));
    return earned?.earnedAt ?  new Date(earned.earnedAt).toLocaleDateString() : null;
  };

  const getProgressPercentage = () => {
    if (stats.total === 0) return 0;
    return Math.round((stats. earned / stats.total) * 100);
  };

  const getRarityColor = (rarity) => {
    const colors = { common: 'border-gray-400 from-gray-50 to-gray-100', rare:  'border-blue-400 from-blue-50 to-blue-100', epic: 'border-purple-400 from-purple-50 to-purple-100', legendary: 'border-yellow-400 from-yellow-50 to-yellow-100' };
    return colors[rarity] || colors.common;
  };

  const getRarityBadge = (rarity) => {
    const badges = { common: 'bg-gray-100 text-gray-700', rare: 'bg-blue-100 text-blue-700', epic: 'bg-purple-100 text-purple-700', legendary: 'bg-yellow-100 text-yellow-700' };
    return badges[rarity] || badges.common;
  };

  const getCategoryIcon = (category) => {
    const icons = { milestone: '🎯', expertise: '🧠', versatility: '🌈', persistence: '💪', speed: '⚡', streak: '🔥' };
    return icons[category] || '🏆';
  };

  if (loading && achievements.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Loading achievements..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm: px-6 lg:px-8">
        <div className="mb-8"> {/* Header */}
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Trophy className="text-yellow-500" size={36} />
            Achievements & Leaderboard
          </h1>
          <p className="text-gray-600 mt-2">Track your progress and compete with other developers</p>
        </div>

        <div className="grid grid-cols-1 md: grid-cols-4 gap-6 mb-8"> {/* Stats Overview */}
          <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 text-sm font-medium">Total Points</p>
                <p className="text-4xl font-bold mt-2">{stats.points}</p>
              </div>
              <Star className="text-yellow-200" size={48} />
            </div>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Achievements</p>
                <p className="text-4xl font-bold mt-2">{stats.earned} / {stats.total}</p>
              </div>
              <Award className="text-blue-200" size={48} />
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Completion</p>
                <p className="text-4xl font-bold mt-2">{getProgressPercentage()}%</p>
              </div>
              <TrendingUp className="text-purple-200" size={48} />
            </div>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Rank</p>
                <p className="text-4xl font-bold mt-2">{stats.rank ?  `#${stats.rank}` : '—'}</p>
              </div>
              <Medal className="text-green-200" size={48} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-8"> {/* Progress Bar */}
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-gray-900">Overall Progress</h3>
            <span className="text-sm text-gray-600">{stats.earned} of {stats.total} unlocked</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 via-purple-600 to-yellow-500 h-full rounded-full transition-all duration-500" style={{ width: `${getProgressPercentage()}%` }}></div>
          </div>
        </div>

        {error && ( // Error Message
          <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
            <Sparkles size={20} />
            {error}
          </div>
        )}

        <div className="mb-6"> {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button onClick={() => setActiveTab('achievements')} className={`px-6 py-3 font-medium transition-colors ${activeTab === 'achievements' ? 'border-b-2 border-blue-600 text-blue-600' :  'text-gray-600 hover:text-gray-900'}`}>
              🏆 Achievements
            </button>
            <button onClick={() => setActiveTab('leaderboard')} className={`px-6 py-3 font-medium transition-colors ${activeTab === 'leaderboard' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}>
              👑 Leaderboard
            </button>
          </div>
        </div>

        {activeTab === 'achievements' ?  ( // Achievements Tab
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allAchievements.map((achievement) => {
              const earned = isAchievementEarned(achievement.id);
              const earnedDate = getAchievementDate(achievement.id);
              return (
                <div key={achievement.id} className={`rounded-lg shadow-md p-6 transition-all duration-200 border-2 ${earned ? `bg-gradient-to-br ${getRarityColor(achievement.rarity)} hover:shadow-xl` : 'bg-white border-gray-200 opacity-75'}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className={`text-5xl ${earned ? '' : 'grayscale opacity-40'}`}>{achievement.icon || getCategoryIcon(achievement.category)}</div>
                      <span className={`text-xs px-2 py-1 rounded font-medium ${getRarityBadge(achievement. rarity)}`}>{achievement.rarity}</span>
                    </div>
                    {earned ?  <CheckCircle className="text-green-600" size={24} /> : <Lock className="text-gray-400" size={24} />}
                  </div>
                  <h3 className={`font-bold text-lg mb-2 ${earned ? 'text-gray-900' : 'text-gray-600'}`}>{achievement.title}</h3>
                  <p className={`text-sm mb-3 ${earned ? 'text-gray-700' : 'text-gray-500'}`}>{achievement.description}</p>
                  <div className="flex items-center justify-between">
                    <span className={`badge ${earned ? 'badge-warning' : 'badge-info'} flex items-center gap-1`}>
                      <Star size={14} />
                      {achievement.points} pts
                    </span>
                    {earned && earnedDate && <span className="text-xs text-green-600 font-medium">✓ {earnedDate}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        ) : ( // Leaderboard Tab
          <div className="bg-white rounded-lg shadow overflow-hidden">
            {leaderboard.length === 0 ? (
              <div className="p-12 text-center">
                <Trophy className="mx-auto text-gray-300 mb-4" size={64} />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">No leaderboard data yet</h3>
                <p className="text-gray-500">Start earning achievements to appear on the leaderboard!</p>
              </div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rank</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Points</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Achievements</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {leaderboard.map((entry, index) => (
                    <tr key={entry._id} className={`${entry._id === user.id ? 'bg-blue-50 font-semibold' : 'hover:bg-gray-50'}`}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {index === 0 && '🥇'}
                          {index === 1 && '🥈'}
                          {index === 2 && '🥉'}
                          {index > 2 && <span className="text-gray-600">#{index + 1}</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-900">{entry.name || 'Unknown'}</span>
                          {entry._id === user.id && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">You</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="flex items-center gap-1 text-yellow-600 font-bold">
                          <Star size={16} />
                          {entry.totalPoints || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600">{entry.achievementCount || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'achievements' && stats.earned === 0 && ( // Motivational Messages
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
            <Target className="mx-auto text-blue-600 mb-3" size={48} />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Start Your Journey!  🚀</h3>
            <p className="text-gray-600">Deploy your first project to unlock your first achievement and start earning points!</p>
          </div>
        )}

        {activeTab === 'achievements' && stats.earned > 0 && stats.earned < stats.total && (
          <div className="mt-8 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg p-6">
            <div className="flex items-center gap-4">
              <Zap size={48} />
              <div>
                <h3 className="text-xl font-bold mb-1">Keep Going!  💪</h3>
                <p className="text-purple-100">You've unlocked {stats.earned} achievements.  Only {stats.total - stats.earned} more to go!</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'achievements' && stats.earned === stats.total && stats.total > 0 && (
          <div className="mt-8 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-lg p-8 text-center">
            <Trophy className="mx-auto mb-4" size={64} />
            <h2 className="text-3xl font-bold mb-2">🎉 Congratulations! 🎉</h2>
            <p className="text-yellow-100 text-lg">You've unlocked all {stats.total} achievements and earned {stats.points} points!</p>
            <p className="text-yellow-100 mt-2">You are a true CI/CD Master! 👑</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Achievements;