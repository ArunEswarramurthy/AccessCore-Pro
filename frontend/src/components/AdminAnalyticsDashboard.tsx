import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  TrendingUp, Users, BookOpen, Clock, Target, Activity, Award, 
  Zap, Eye, Download, BarChart3, PieChart, Calendar, Filter,
  Search, RefreshCw, Settings, AlertCircle, CheckCircle
} from 'lucide-react';

interface AnalyticsData {
  popularTopics: any[];
  topicPerformance: any[];
  dailyActivity: any[];
  topStudents: any[];
}

const AdminAnalyticsDashboard = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [liveSessions, setLiveSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('7d');
  const [selectedMetric, setSelectedMetric] = useState('sessions');

  useEffect(() => {
    fetchAnalytics();
    fetchLiveSessions();
    
    // Refresh data every 30 seconds
    const interval = setInterval(() => {
      fetchLiveSessions();
    }, 30000);
    
    return () => clearInterval(interval);
  }, [dateRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/enhanced-practice/analytics');
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data.analytics);
      } else {
        // Mock data for demo
        setAnalytics({
          popularTopics: [
            { topic: { name: 'JavaScript Basics' }, dataValues: { attempts: 45 } },
            { topic: { name: 'Data Structures' }, dataValues: { attempts: 38 } },
            { topic: { name: 'Algorithms' }, dataValues: { attempts: 32 } },
            { topic: { name: 'React Hooks' }, dataValues: { attempts: 28 } },
            { topic: { name: 'Python Functions' }, dataValues: { attempts: 25 } }
          ],
          topicPerformance: [
            { topic: { name: 'JavaScript Basics' }, dataValues: { avgScore: 85, attempts: 45 } },
            { topic: { name: 'Data Structures' }, dataValues: { avgScore: 72, attempts: 38 } },
            { topic: { name: 'Algorithms' }, dataValues: { avgScore: 68, attempts: 32 } },
            { topic: { name: 'React Hooks' }, dataValues: { avgScore: 78, attempts: 28 } }
          ],
          dailyActivity: [
            { date: '2024-01-20', dataValues: { sessions: 25 } },
            { date: '2024-01-19', dataValues: { sessions: 32 } },
            { date: '2024-01-18', dataValues: { sessions: 28 } },
            { date: '2024-01-17', dataValues: { sessions: 35 } },
            { date: '2024-01-16', dataValues: { sessions: 22 } }
          ],
          topStudents: [
            { student_id: 'STU001', dataValues: { sessions: 15, avgScore: 92, totalTime: 1800 } },
            { student_id: 'STU002', dataValues: { sessions: 12, avgScore: 88, totalTime: 1650 } },
            { student_id: 'STU003', dataValues: { sessions: 11, avgScore: 85, totalTime: 1420 } },
            { student_id: 'STU004', dataValues: { sessions: 10, avgScore: 90, totalTime: 1380 } }
          ]
        });
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setAnalytics({
        popularTopics: [],
        topicPerformance: [],
        dailyActivity: [],
        topStudents: []
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchLiveSessions = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/enhanced-practice/live-sessions');
      if (response.ok) {
        const data = await response.json();
        setLiveSessions(data.liveSessions);
      } else {
        // Mock live sessions
        setLiveSessions([
          {
            id: 'session_1',
            topic: 'JavaScript Fundamentals',
            participants: 8,
            startedAt: new Date(Date.now() - 12 * 60 * 1000),
            avgScore: 76
          },
          {
            id: 'session_2', 
            topic: 'Data Structures Practice',
            participants: 5,
            startedAt: new Date(Date.now() - 5 * 60 * 1000),
            avgScore: 68
          }
        ]);
      }
    } catch (error) {
      console.error('Error fetching live sessions:', error);
      setLiveSessions([]);
    }
  };

  const generateReport = async (reportType: string) => {
    try {
      // Mock report generation
      const reportData = {
        type: reportType,
        generatedAt: new Date().toISOString(),
        data: analytics
      };
      
      const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${reportType}-report-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error generating report:', error);
    }
  };

  const getPerformanceColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Practice Analytics</h1>
          <p className="text-gray-600">Monitor student engagement and performance</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1d">Last 24h</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={fetchAnalytics}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Students</p>
                <p className="text-2xl font-bold">{analytics?.topStudents?.length || 0}</p>
                <p className="text-xs text-green-600">+12% from last week</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <BookOpen className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Practice Sessions</p>
                <p className="text-2xl font-bold">
                  {analytics?.dailyActivity?.reduce((sum, day) => sum + (day.dataValues?.sessions || 0), 0) || 0}
                </p>
                <p className="text-xs text-green-600">+8% from last week</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Activity className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Live Sessions</p>
                <p className="text-2xl font-bold">{liveSessions.length}</p>
                <p className="text-xs text-blue-600">Currently active</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Performance</p>
                <p className="text-2xl font-bold">
                  {analytics?.topicPerformance?.length > 0 
                    ? Math.round(analytics.topicPerformance.reduce((acc, curr) => 
                        acc + (curr.dataValues?.avgScore || 0), 0) / analytics.topicPerformance.length)
                    : 0}%
                </p>
                <p className="text-xs text-green-600">+5% from last week</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="topics">Topics</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="live">Live Sessions</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Daily Activity Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Daily Practice Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics?.dailyActivity?.slice(0, 7).map((day, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        {new Date(day.date).toLocaleDateString()}
                      </span>
                      <div className="flex items-center gap-2">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${Math.min((day.dataValues?.sessions || 0) / 40 * 100, 100)}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium w-8">
                          {day.dataValues?.sessions || 0}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Popular Topics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="w-5 h-5" />
                  Most Popular Topics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics?.popularTopics?.slice(0, 5).map((topic, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full bg-blue-${(index + 1) * 100}`}></div>
                        <span className="text-sm">{topic.topic?.name || 'Unknown Topic'}</span>
                      </div>
                      <Badge variant="outline">
                        {topic.dataValues?.attempts || 0} attempts
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="topics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Topic Performance Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics?.topicPerformance?.map((topic, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium">{topic.topic?.name || 'Unknown Topic'}</h4>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                        <span>Avg Score: {Math.round(topic.dataValues?.avgScore || 0)}%</span>
                        <span>Attempts: {topic.dataValues?.attempts || 0}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getPerformanceColor(topic.dataValues?.avgScore || 0)}>
                        {Math.round(topic.dataValues?.avgScore || 0)}%
                      </Badge>
                      <Button size="sm" variant="outline">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Students</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analytics?.topStudents?.slice(0, 10).map((student, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium">#{index + 1}</span>
                      </div>
                      <div>
                        <h4 className="font-medium">Student {student.student_id}</h4>
                        <p className="text-sm text-gray-600">
                          {student.dataValues?.sessions || 0} sessions completed
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{Math.round(student.dataValues?.avgScore || 0)}%</p>
                      <p className="text-sm text-gray-600">
                        {formatDuration(Math.round((student.dataValues?.totalTime || 0) / 60))} total
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="live" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Live Practice Sessions
                <Badge variant="outline" className="ml-auto">
                  Auto-refresh: 30s
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {liveSessions.map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg bg-green-50">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                      <div>
                        <h4 className="font-medium">{session.topic}</h4>
                        <p className="text-sm text-gray-600">
                          Started {new Date(session.startedAt).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {session.participants}
                      </p>
                      <p className="text-sm text-gray-600">Avg: {session.avgScore}%</p>
                    </div>
                  </div>
                ))}
                {liveSessions.length === 0 && (
                  <div className="text-center py-8">
                    <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500">No active practice sessions</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Generate Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button 
                  className="h-20 flex-col gap-2"
                  onClick={() => generateReport('practice-summary')}
                >
                  <Download className="w-5 h-5" />
                  Practice Summary Report
                </Button>
                <Button 
                  variant="outline" 
                  className="h-20 flex-col gap-2"
                  onClick={() => generateReport('performance-analytics')}
                >
                  <TrendingUp className="w-5 h-5" />
                  Performance Analytics
                </Button>
                <Button 
                  variant="outline" 
                  className="h-20 flex-col gap-2"
                  onClick={() => generateReport('student-engagement')}
                >
                  <Users className="w-5 h-5" />
                  Student Engagement
                </Button>
                <Button 
                  variant="outline" 
                  className="h-20 flex-col gap-2"
                  onClick={() => generateReport('topic-usage')}
                >
                  <BookOpen className="w-5 h-5" />
                  Topic Usage Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminAnalyticsDashboard;