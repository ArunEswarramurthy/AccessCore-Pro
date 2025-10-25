import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  History, 
  Trophy, 
  Clock, 
  Target, 
  Download, 
  Search,
  TrendingUp,
  Calendar,
  BookOpen,
  Code,
  ArrowLeft
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface TestResult {
  id: number;
  studentName: string;
  prompt: string;
  questionType: string;
  difficulty: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  timeSpent: number;
  testDuration: number;
  completedAt: string;
  date: string;
}

const AIPracticeHistory = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState<TestResult[]>([]);
  const [filteredHistory, setFilteredHistory] = useState<TestResult[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('aiPracticeHistory');
      if (storedHistory) {
        const parsedHistory = JSON.parse(storedHistory);
        setHistory(parsedHistory);
        setFilteredHistory(parsedHistory);
      }
    } catch (error) {
      console.error('Error loading history:', error);
    }
  }, []);

  useEffect(() => {
    let filtered = history;

    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.prompt?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.studentName?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterType !== 'all') {
      filtered = filtered.filter(item => item.questionType === filterType);
    }

    if (filterDifficulty !== 'all') {
      filtered = filtered.filter(item => item.difficulty === filterDifficulty);
    }

    setFilteredHistory(filtered);
  }, [history, searchTerm, filterType, filterDifficulty]);

  const downloadHistory = () => {
    if (history.length === 0) {
      toast.error('No history to download');
      return;
    }

    const historyData = {
      exportDate: new Date().toISOString(),
      totalTests: history.length,
      tests: history.map(item => ({
        topic: item.prompt,
        type: item.questionType,
        difficulty: item.difficulty,
        score: `${item.score}/${item.totalQuestions}`,
        percentage: `${item.percentage}%`,
        completedAt: new Date(item.completedAt).toLocaleString()
      }))
    };

    const blob = new Blob([JSON.stringify(historyData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `practice-history-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('History downloaded!');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getPerformanceColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600 bg-green-100';
    if (percentage >= 60) return 'text-blue-600 bg-blue-100';
    return 'text-yellow-600 bg-yellow-100';
  };

  const stats = {
    totalTests: history.length,
    avgScore: history.length > 0 ? Math.round(history.reduce((acc, item) => acc + item.percentage, 0) / history.length) : 0,
    bestScore: history.length > 0 ? Math.max(...history.map(item => item.percentage)) : 0
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <img src="/AccessCore-Pro-logo.png" alt="AccessCore Pro" className="w-8 h-8" />
              <span className="font-bold text-blue-600">AccessCore Pro</span>
            </div>
            <div className="h-6 w-px bg-gray-300"></div>
            <Button variant="outline" onClick={() => navigate('/student/ai-practice')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <History className="w-6 h-6 text-blue-600" />
                Practice History
              </h1>
              <p className="text-gray-600">Track your progress and performance</p>
            </div>
          </div>
          <Button onClick={downloadHistory} disabled={history.length === 0}>
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <BookOpen className="w-6 h-6 mx-auto mb-2 text-blue-600" />
              <div className="text-xl font-bold text-blue-600">{stats.totalTests}</div>
              <div className="text-sm text-gray-600">Total Tests</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <TrendingUp className="w-6 h-6 mx-auto mb-2 text-green-600" />
              <div className="text-xl font-bold text-green-600">{stats.avgScore}%</div>
              <div className="text-sm text-gray-600">Average Score</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Trophy className="w-6 h-6 mx-auto mb-2 text-yellow-600" />
              <div className="text-xl font-bold text-yellow-600">{stats.bestScore}%</div>
              <div className="text-sm text-gray-600">Best Score</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-3">
              <div className="flex-1 min-w-[200px] relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search tests..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="mcq">MCQ</SelectItem>
                  <SelectItem value="coding">Coding</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterDifficulty} onValueChange={setFilterDifficulty}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* History List */}
        {filteredHistory.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <History className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">
                {history.length === 0 ? 'No Practice History' : 'No Results Found'}
              </h3>
              <p className="text-gray-500 mb-4">
                {history.length === 0 
                  ? 'Start taking practice tests to see your history'
                  : 'Try adjusting your search criteria'
                }
              </p>
              <Button onClick={() => navigate('/student/ai-practice')}>
                Start Practice Test
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredHistory.map((item) => (
              <Card key={item.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-medium">{item.prompt}</h3>
                        <Badge variant="outline" className="text-xs">
                          {item.questionType === 'mcq' ? (
                            <BookOpen className="w-3 h-3 mr-1" />
                          ) : (
                            <Code className="w-3 h-3 mr-1" />
                          )}
                          {item.questionType?.toUpperCase()}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {item.difficulty?.charAt(0).toUpperCase() + item.difficulty?.slice(1)}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Target className="w-3 h-3" />
                          {item.score}/{item.totalQuestions}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatTime(item.timeSpent)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(item.completedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${getPerformanceColor(item.percentage)}`}>
                      {item.percentage}%
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIPracticeHistory;