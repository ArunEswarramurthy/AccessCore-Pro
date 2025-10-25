import React, { useState, useEffect } from 'react';
import StudentLayout from '../components/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Trophy, Award, Star, Target, TrendingUp, Medal, Crown, Zap } from 'lucide-react';

interface Badge {
  id: number;
  name: string;
  description: string;
  icon: string;
  points: number;
  earnedAt?: string;
}

interface StudentStats {
  totalBadges: number;
  totalPoints: number;
  coursesCompleted: number;
  coursesEnrolled: number;
  averageTestScore: number;
}

interface LeaderboardEntry {
  studentId: number;
  totalPoints: number;
  badgeCount: number;
  completedCourses: number;
}

const StudentGamification: React.FC = () => {
  const [badges, setBadges] = useState<Badge[]>([]);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);
  const [stats, setStats] = useState<StudentStats>({
    totalBadges: 0,
    totalPoints: 0,
    coursesCompleted: 0,
    coursesEnrolled: 0,
    averageTestScore: 0
  });
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [activeTab, setActiveTab] = useState('badges');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBadges();
    fetchEarnedBadges();
    fetchStats();
    fetchLeaderboard();
  }, []);

  const fetchBadges = async () => {
    try {
      const response = await fetch('/api/badges');
      const data = await response.json();
      if (data.success) {
        setBadges(data.badges);
      }
    } catch (error) {
      console.error('Error fetching badges:', error);
    }
  };

  const fetchEarnedBadges = async () => {
    try {
      const response = await fetch('/api/my-badges', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setEarnedBadges(data.badges.map((b: any) => ({ ...b.badge, earnedAt: b.earnedAt })));
      }
    } catch (error) {
      console.error('Error fetching earned badges:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/my-stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('/api/leaderboard?type=points&limit=10');
      const data = await response.json();
      if (data.success) {
        setLeaderboard(data.leaderboard);
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    }
  };

  const getBadgeIcon = (iconName: string) => {
    const icons: { [key: string]: React.ReactNode } = {
      trophy: <Trophy className="w-8 h-8 text-yellow-500" />,
      award: <Award className="w-8 h-8 text-blue-500" />,
      star: <Star className="w-8 h-8 text-orange-500" />,
      target: <Target className="w-8 h-8 text-green-500" />,
      medal: <Medal className="w-8 h-8 text-purple-500" />,
      crown: <Crown className="w-8 h-8 text-yellow-500" />,
      zap: <Zap className="w-8 h-8 text-blue-500" />
    };
    return icons[iconName] || <Award className="w-8 h-8 text-gray-400" />;
  };

  const getRankIcon = (position: number) => {
    if (position === 1) return <Crown className="w-6 h-6 text-yellow-500" />;
    if (position === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (position === 3) return <Medal className="w-6 h-6 text-amber-600" />;
    return <span className="w-6 h-6 flex items-center justify-center text-sm font-bold">#{position}</span>;
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 rounded-xl p-8 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-3 bg-gradient-to-r from-white to-cyan-100 bg-clip-text text-transparent">Achievements & Progress</h1>
              <p className="text-cyan-100 text-lg">Track your learning journey and celebrate milestones</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
              <Trophy className="w-12 h-12 text-yellow-300" />
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 hover:shadow-lg transition-all duration-200">
            <CardContent className="pt-6">
              <div className="flex items-center">
                <div className="bg-yellow-100 rounded-full p-3">
                  <Trophy className="w-8 h-8 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-yellow-700">Total Points</p>
                  <p className="text-2xl font-bold text-yellow-900">{stats.totalPoints}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200 hover:shadow-lg transition-all duration-200">
            <CardContent className="pt-6">
              <div className="flex items-center">
                <div className="bg-blue-100 rounded-full p-3">
                  <Award className="w-8 h-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-blue-700">Badges Earned</p>
                  <p className="text-2xl font-bold text-blue-900">{stats.totalBadges}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 hover:shadow-lg transition-all duration-200">
            <CardContent className="pt-6">
              <div className="flex items-center">
                <div className="bg-green-100 rounded-full p-3">
                  <Target className="w-8 h-8 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-green-700">Courses Done</p>
                  <p className="text-2xl font-bold text-green-900">{stats.coursesCompleted}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-cyan-50 to-blue-50 border-cyan-200 hover:shadow-lg transition-all duration-200">
            <CardContent className="pt-6">
              <div className="flex items-center">
                <div className="bg-cyan-100 rounded-full p-3">
                  <TrendingUp className="w-8 h-8 text-cyan-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-cyan-700">Avg Score</p>
                  <p className="text-2xl font-bold text-cyan-900">{Math.round(stats.averageTestScore)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-200 hover:shadow-lg transition-all duration-200">
            <CardContent className="pt-6">
              <div className="flex items-center">
                <div className="bg-indigo-100 rounded-full p-3">
                  <Star className="w-8 h-8 text-indigo-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-indigo-700">Progress</p>
                  <p className="text-2xl font-bold text-indigo-900">
                    {stats.coursesEnrolled > 0 ? Math.round((stats.coursesCompleted / stats.coursesEnrolled) * 100) : 0}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('badges')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'badges'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              My Badges ({earnedBadges.length})
            </button>
            <button
              onClick={() => setActiveTab('available')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'available'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Available Badges
            </button>
            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'leaderboard'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Leaderboard
            </button>
          </nav>
        </div>

        {/* My Badges Tab */}
        {activeTab === 'badges' && (
          <Card>
            <CardHeader>
              <CardTitle>Earned Badges ({earnedBadges.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <div className="text-gray-500">Loading badges...</div>
                </div>
              ) : earnedBadges.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {earnedBadges.map((badge) => (
                    <Card key={badge.id} className="text-center p-4 bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
                      <div className="flex justify-center mb-3">
                        {getBadgeIcon(badge.icon)}
                      </div>
                      <h3 className="font-semibold text-sm mb-1">{badge.name}</h3>
                      <p className="text-xs text-gray-600 mb-2">{badge.description}</p>
                      <Badge variant="default" className="text-xs">
                        {badge.points} pts
                      </Badge>
                      {badge.earnedAt && (
                        <p className="text-xs text-gray-500 mt-2">
                          Earned: {new Date(badge.earnedAt).toLocaleDateString()}
                        </p>
                      )}
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No badges earned yet. Complete courses and tests to earn your first badge!</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Available Badges Tab */}
        {activeTab === 'available' && (
          <Card>
            <CardHeader>
              <CardTitle>Available Badges</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {badges.filter(badge => !earnedBadges.find(earned => earned.id === badge.id)).map((badge) => (
                  <Card key={badge.id} className="text-center p-4 bg-gray-50 border-gray-200 opacity-75">
                    <div className="flex justify-center mb-3 text-gray-400">
                      {getBadgeIcon(badge.icon)}
                    </div>
                    <h3 className="font-semibold text-sm mb-1">{badge.name}</h3>
                    <p className="text-xs text-gray-600 mb-2">{badge.description}</p>
                    <Badge variant="outline" className="text-xs">
                      {badge.points} pts
                    </Badge>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Leaderboard Tab */}
        {activeTab === 'leaderboard' && (
          <Card>
            <CardHeader>
              <CardTitle>Leaderboard - Top Performers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {leaderboard.map((entry, index) => (
                  <div key={entry.studentId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {getRankIcon(index + 1)}
                      <div>
                        <p className="font-semibold">Student {entry.studentId}</p>
                        <p className="text-sm text-gray-600">
                          {entry.badgeCount} badges earned
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-blue-600">
                        {entry.totalPoints} pts
                      </p>
                    </div>
                  </div>
                ))}
                {leaderboard.length === 0 && (
                  <div className="text-center py-8">
                    <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No leaderboard data available yet</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </StudentLayout>
  );
};

export default StudentGamification;