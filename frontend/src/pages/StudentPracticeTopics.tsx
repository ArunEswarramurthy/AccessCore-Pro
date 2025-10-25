import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StudentLayout from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { BookOpen, Play, Trophy, Clock, Target, Search, Filter } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

interface PracticeTopic {
  id: number;
  name: string;
  description: string;
  questionCount: number;
  mcqCount: number;
  codingCount: number;
  difficulties: {
    easy: number;
    medium: number;
    hard: number;
  };
}

interface PracticeHistory {
  id: number;
  topic: string;
  score: string;
  percentage: string;
  timeTaken: number;
  completedAt: string;
  difficulty: string;
}

const StudentPracticeTopics = () => {
  return null; // Hidden
  const [topics, setTopics] = useState<PracticeTopic[]>([]);
  const [filteredTopics, setFilteredTopics] = useState<PracticeTopic[]>([]);
  const [history, setHistory] = useState<PracticeHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [selectedTopic, setSelectedTopic] = useState<PracticeTopic | null>(null);
  const [showStartDialog, setShowStartDialog] = useState(false);
  const [testConfig, setTestConfig] = useState({
    questionCount: 10,
    difficulty: "all"
  });

  const navigate = useNavigate();
  const studentId = localStorage.getItem('studentId') || 'student123';

  useEffect(() => {
    fetchTopics();
    fetchHistory();
  }, []);

  useEffect(() => {
    filterTopics();
  }, [topics, searchTerm, filterType]);

  const fetchTopics = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:5000/api/enhanced-practice/student/topics");
      setTopics(response.data.data || []);
    } catch (error) {
      console.error("Error fetching topics:", error);
      toast.error("Failed to load practice topics");
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/enhanced-practice/student/${studentId}/history`);
      setHistory(response.data.data || []);
    } catch (error) {
      console.error("Error fetching history:", error);
    }
  };

  const filterTopics = () => {
    let filtered = topics;

    if (searchTerm) {
      filtered = filtered.filter(topic =>
        topic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        topic.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterType !== "all") {
      filtered = filtered.filter(topic => {
        if (filterType === "mcq") return topic.mcqCount > 0;
        if (filterType === "coding") return topic.codingCount > 0;
        return true;
      });
    }

    setFilteredTopics(filtered);
  };

  const handleStartPractice = (topic: PracticeTopic) => {
    setSelectedTopic(topic);
    setTestConfig({
      questionCount: Math.min(10, topic.questionCount),
      difficulty: "all"
    });
    setShowStartDialog(true);
  };

  const startPracticeTest = async () => {
    try {
      if (!selectedTopic) return;

      setLoading(true);
      const response = await axios.post(
        `http://localhost:5000/api/enhanced-practice/student/topics/${selectedTopic.id}/start`,
        testConfig
      );

      // Store practice session data
      localStorage.setItem('practiceSession', JSON.stringify({
        topicId: selectedTopic.id,
        topicName: selectedTopic.name,
        questions: response.data.data.questions,
        totalQuestions: response.data.data.totalQuestions,
        startTime: Date.now()
      }));

      setShowStartDialog(false);
      navigate('/student/practice-test');
    } catch (error: any) {
      console.error("Error starting practice:", error);
      toast.error(error.response?.data?.error || "Failed to start practice test");
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    if (!seconds) return "N/A";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <StudentLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-8 text-white shadow-lg">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold mb-3 tracking-tight">🎯 Practice Arena</h1>
              <p className="text-blue-100 text-lg font-medium">
                Sharpen your skills with targeted practice sessions
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{topics.length}</div>
              <div className="text-blue-100">Topics Available</div>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex gap-4 items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search topics..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-48">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Topics</SelectItem>
              <SelectItem value="mcq">MCQ Only</SelectItem>
              <SelectItem value="coding">Coding Only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Topics Grid */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {loading && filteredTopics.length === 0 ? (
                <div className="col-span-2 text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto"></div>
                </div>
              ) : filteredTopics.length === 0 ? (
                <div className="col-span-2 text-center py-12 text-gray-500">
                  {searchTerm || filterType !== "all" ? "No topics match your search criteria" : "No practice topics available"}
                </div>
              ) : (
                filteredTopics.map((topic) => (
                  <Card key={topic.id} className="hover:shadow-lg transition-all duration-300 border-l-4 border-l-blue-500">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg font-semibold text-gray-900 line-clamp-2">
                          {topic.name}
                        </CardTitle>
                        <Badge variant="outline" className="ml-2">
                          {topic.questionCount} Q's
                        </Badge>
                      </div>
                      {topic.description && (
                        <p className="text-sm text-gray-600 line-clamp-2">{topic.description}</p>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex gap-2 flex-wrap">
                        {topic.mcqCount > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {topic.mcqCount} MCQ
                          </Badge>
                        )}
                        {topic.codingCount > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {topic.codingCount} Coding
                          </Badge>
                        )}
                      </div>

                      <div className="flex gap-2 text-xs">
                        {topic.difficulties.easy > 0 && (
                          <span className={`px-2 py-1 rounded ${getDifficultyColor('easy')}`}>
                            {topic.difficulties.easy} Easy
                          </span>
                        )}
                        {topic.difficulties.medium > 0 && (
                          <span className={`px-2 py-1 rounded ${getDifficultyColor('medium')}`}>
                            {topic.difficulties.medium} Medium
                          </span>
                        )}
                        {topic.difficulties.hard > 0 && (
                          <span className={`px-2 py-1 rounded ${getDifficultyColor('hard')}`}>
                            {topic.difficulties.hard} Hard
                          </span>
                        )}
                      </div>

                      <Button
                        onClick={() => handleStartPractice(topic)}
                        className="w-full bg-blue-600 hover:bg-blue-700"
                        disabled={loading || topic.questionCount === 0}
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Start Practice
                      </Button>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                {history.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No practice history yet</p>
                    <p className="text-sm">Start practicing to see your progress!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {history.slice(0, 5).map((item) => (
                      <div key={item.id} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="font-medium text-sm text-gray-900 line-clamp-1">
                            {item.topic}
                          </h4>
                          <Badge
                            variant={parseInt(item.percentage) >= 70 ? "default" : "secondary"}
                            className="text-xs"
                          >
                            {item.percentage}
                          </Badge>
                        </div>
                        <div className="flex justify-between text-xs text-gray-600">
                          <span>{item.score}</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatTime(item.timeTaken)}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {new Date(item.completedAt).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                    {history.length > 5 && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => navigate('/student/practice-history')}
                      >
                        View All History
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Start Practice Dialog */}
        <Dialog open={showStartDialog} onOpenChange={setShowStartDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Configure Practice Test</DialogTitle>
            </DialogHeader>
            {selectedTopic && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">{selectedTopic.name}</h3>
                  <p className="text-sm text-gray-600">{selectedTopic.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Number of Questions</label>
                    <Select
                      value={testConfig.questionCount.toString()}
                      onValueChange={(value) => setTestConfig(prev => ({ ...prev, questionCount: parseInt(value) }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 Questions</SelectItem>
                        <SelectItem value="10">10 Questions</SelectItem>
                        <SelectItem value="15">15 Questions</SelectItem>
                        <SelectItem value="20">20 Questions</SelectItem>
                        <SelectItem value={selectedTopic.questionCount.toString()}>
                          All ({selectedTopic.questionCount})
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Difficulty</label>
                    <Select
                      value={testConfig.difficulty}
                      onValueChange={(value) => setTestConfig(prev => ({ ...prev, difficulty: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Levels</SelectItem>
                        <SelectItem value="easy">Easy Only</SelectItem>
                        <SelectItem value="medium">Medium Only</SelectItem>
                        <SelectItem value="hard">Hard Only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Topic Statistics</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-blue-700">Total Questions:</span>
                      <span className="font-medium ml-2">{selectedTopic.questionCount}</span>
                    </div>
                    <div>
                      <span className="text-blue-700">MCQ:</span>
                      <span className="font-medium ml-2">{selectedTopic.mcqCount}</span>
                    </div>
                    <div>
                      <span className="text-blue-700">Coding:</span>
                      <span className="font-medium ml-2">{selectedTopic.codingCount}</span>
                    </div>
                    <div>
                      <span className="text-blue-700">Estimated Time:</span>
                      <span className="font-medium ml-2">{testConfig.questionCount * 2} min</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowStartDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={startPracticeTest} disabled={loading}>
                    {loading ? "Starting..." : "Start Practice"}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </StudentLayout>
  );
};

export default StudentPracticeTopics;