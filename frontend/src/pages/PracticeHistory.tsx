import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StudentLayout from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  History, 
  Trophy, 
  Clock, 
  Target, 
  TrendingUp, 
  Calendar,
  Search,
  Filter,
  Download,
  Eye
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

interface PracticeHistory {
  id: number;
  topic: string;
  score: string;
  percentage: string;
  timeTaken: number;
  completedAt: string;
  difficulty: string;
}

interface Analytics {
  totalTests: number;
  averageScore: number;
  totalTimeSpent: number;
  topicPerformance: { [key: string]: any };
  recentActivity: any[];
}

const PracticeHistory = () => {
  const [history, setHistory] = useState<PracticeHistory[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [filteredHistory, setFilteredHistory] = useState<PracticeHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [filterScore, setFilterScore] = useState("all");

  const navigate = useNavigate();
  const studentId = localStorage.getItem('studentId') || 'student123';

  useEffect(() => {
    fetchHistory();
    fetchAnalytics();
  }, []);

  useEffect(() => {
    filterAndSortHistory();
  }, [history, searchTerm, sortBy, filterScore]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/api/enhanced-practice/student/${studentId}/history`);
      setHistory(response.data.data || []);
    } catch (error) {
      console.error("Error fetching history:", error);
      toast.error("Failed to load practice history");
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/enhanced-practice/student/${studentId}/analytics`);
      setAnalytics(response.data.data);
    } catch (error) {
      console.error("Error fetching analytics:", error);
    }
  };

  const filterAndSortHistory = () => {
    let filtered = history;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.topic.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Score filter
    if (filterScore !== "all") {
      filtered = filtered.filter(item => {
        const percentage = parseInt(item.percentage);
        switch (filterScore) {
          case "excellent": return percentage >= 90;
          case "good": return percentage >= 70 && percentage < 90;
          case "average": return percentage >= 50 && percentage < 70;
          case "poor": return percentage < 50;
          default: return true;
        }
      });
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "date":
          return new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime();
        case "score":
          return parseInt(b.percentage) - parseInt(a.percentage);
        case "topic":
          return a.topic.localeCompare(b.topic);
        case "time":
          return b.timeTaken - a.timeTaken;
        default:
          return 0;
      }
    });

    setFilteredHistory(filtered);
  };

  const formatTime = (seconds: number) => {
    if (!seconds) return "N/A";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getScoreColor = (percentage: string) => {
    const score = parseInt(percentage);
    if (score >= 90) return "text-green-600";
    if (score >= 70) return "text-blue-600";
    if (score >= 50) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadge = (percentage: string) => {
    const score = parseInt(percentage);
    if (score >= 90) return { variant: "default" as const, label: "Excellent" };
    if (score >= 70) return { variant: "secondary" as const, label: "Good" };
    if (score >= 50) return { variant: "outline" as const, label: "Average" };
    return { variant: "destructive" as const, label: "Needs Work" };
  };

  const exportHistory = () => {
    const dataStr = JSON.stringify({
      exportDate: new Date().toISOString(),
      totalTests: history.length,
      tests: history.map(item => ({
        topic: item.topic,
        type: "mcq", // Could be enhanced to include actual type
        difficulty: item.difficulty,
        score: item.score,
        percentage: item.percentage,
        completedAt: new Date(item.completedAt).toLocaleString()
      }))
    }, null, 2);
    
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `practice-history-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    
    toast.success("Practice history exported successfully!");
  };

  return (
    <StudentLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-primary flex items-center gap-3">
              <History className="w-8 h-8" />
              Practice History
            </h1>
            <p className="text-gray-600 mt-2">Track your learning progress and performance</p>
          </div>
          <Button onClick={exportHistory} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export History
          </Button>
        </div>

        {/* Analytics Overview */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Tests</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics.totalTests}</p>
                  </div>
                  <Target className="w-8 h-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Average Score</p>
                    <p className="text-2xl font-bold text-gray-900">{analytics.averageScore}%</p>
                  </div>
                  <Trophy className="w-8 h-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Time Spent</p>
                    <p className="text-2xl font-bold text-gray-900">{formatTime(analytics.totalTimeSpent)}</p>
                  </div>
                  <Clock className="w-8 h-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Improvement</p>
                    <p className="text-2xl font-bold text-green-600">+12%</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Filters and Search */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search topics..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Sort by Date</SelectItem>
                  <SelectItem value="score">Sort by Score</SelectItem>
                  <SelectItem value="topic">Sort by Topic</SelectItem>
                  <SelectItem value="time">Sort by Time</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterScore} onValueChange={setFilterScore}>
                <SelectTrigger className="w-48">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Scores</SelectItem>
                  <SelectItem value="excellent">Excellent (90%+)</SelectItem>
                  <SelectItem value="good">Good (70-89%)</SelectItem>
                  <SelectItem value="average">Average (50-69%)</SelectItem>
                  <SelectItem value="poor">Needs Work (&lt;50%)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* History List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Practice Sessions ({filteredHistory.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto"></div>
              </div>
            ) : filteredHistory.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {searchTerm || filterScore !== "all" ? "No results match your filters" : "No practice history found"}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredHistory.map((item) => {
                  const scoreBadge = getScoreBadge(item.percentage);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-gray-900">{item.topic}</h3>
                          <Badge variant={scoreBadge.variant}>{scoreBadge.label}</Badge>
                        </div>
                        
                        <div className="flex items-center gap-6 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Target className="w-4 h-4" />
                            Score: {item.score}
                          </span>
                          <span className={`flex items-center gap-1 font-semibold ${getScoreColor(item.percentage)}`}>
                            <Trophy className="w-4 h-4" />
                            {item.percentage}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {formatTime(item.timeTaken)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(item.completedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/student/practice-result/${item.id}`)}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Topic Performance */}
        {analytics && Object.keys(analytics.topicPerformance).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Topic Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(analytics.topicPerformance).map(([topic, perf]: [string, any]) => (
                  <div key={topic} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{topic}</h4>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                        <span>{perf.attempts} attempts</span>
                        <span>Best: {perf.bestScore}%</span>
                        <span>Average: {perf.averageScore}%</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-bold ${getScoreColor(perf.bestScore.toString())}`}>
                        {perf.bestScore}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </StudentLayout>
  );
};

export default PracticeHistory;