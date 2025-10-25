import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StudentLayout from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Trophy, 
  Clock, 
  Target, 
  CheckCircle, 
  XCircle, 
  RotateCcw, 
  Home,
  TrendingUp,
  Award,
  BookOpen
} from "lucide-react";

interface DetailedResult {
  questionId: number;
  question: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
  difficulty: string;
}

interface PracticeResult {
  id: number;
  topic: {
    id: number;
    name: string;
  };
  score: number;
  totalQuestions: number;
  percentage: number;
  timeTaken: number;
  detailedResults: DetailedResult[];
}

const PracticeTestResult = () => {
  const [result, setResult] = useState<PracticeResult | null>(null);
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    const resultData = localStorage.getItem('practiceResult');
    if (!resultData) {
      navigate('/student/practice-topics');
      return;
    }

    const parsedResult = JSON.parse(resultData);
    setResult(parsedResult);
  }, [navigate]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadgeVariant = (percentage: number) => {
    if (percentage >= 80) return 'default';
    if (percentage >= 60) return 'secondary';
    return 'destructive';
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPerformanceMessage = (percentage: number) => {
    if (percentage >= 90) return { message: "Outstanding! 🌟", color: "text-green-600" };
    if (percentage >= 80) return { message: "Excellent work! 🎉", color: "text-green-600" };
    if (percentage >= 70) return { message: "Good job! 👍", color: "text-blue-600" };
    if (percentage >= 60) return { message: "Keep practicing! 💪", color: "text-yellow-600" };
    return { message: "Need more practice 📚", color: "text-red-600" };
  };

  const handleRetryTopic = () => {
    if (result) {
      navigate('/student/practice-topics');
    }
  };

  const handleViewHistory = () => {
    navigate('/student/practice-history');
  };

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  const performanceMsg = getPerformanceMessage(result.percentage);
  const correctAnswers = result.detailedResults.filter(r => r.isCorrect).length;
  const incorrectAnswers = result.detailedResults.filter(r => !r.isCorrect).length;

  return (
    <StudentLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="mb-4">
            <Trophy className={`w-16 h-16 mx-auto ${getScoreColor(result.percentage)}`} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Practice Complete!</h1>
          <p className="text-lg text-gray-600">{result.topic.name}</p>
        </div>

        {/* Score Overview */}
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-8">
            <div className="text-center mb-6">
              <div className={`text-6xl font-bold mb-2 ${getScoreColor(result.percentage)}`}>
                {result.percentage}%
              </div>
              <div className={`text-xl font-semibold mb-4 ${performanceMsg.color}`}>
                {performanceMsg.message}
              </div>
              <Badge variant={getScoreBadgeVariant(result.percentage)} className="text-lg px-4 py-2">
                {result.score} / {result.totalQuestions} Correct
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Target className="w-6 h-6 text-blue-600 mr-2" />
                  <span className="text-sm font-medium text-gray-600">Score</span>
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {result.score}/{result.totalQuestions}
                </div>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <CheckCircle className="w-6 h-6 text-green-600 mr-2" />
                  <span className="text-sm font-medium text-gray-600">Correct</span>
                </div>
                <div className="text-2xl font-bold text-green-600">{correctAnswers}</div>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <XCircle className="w-6 h-6 text-red-600 mr-2" />
                  <span className="text-sm font-medium text-gray-600">Incorrect</span>
                </div>
                <div className="text-2xl font-bold text-red-600">{incorrectAnswers}</div>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Clock className="w-6 h-6 text-purple-600 mr-2" />
                  <span className="text-sm font-medium text-gray-600">Time</span>
                </div>
                <div className="text-2xl font-bold text-purple-600">
                  {formatTime(result.timeTaken)}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-600">Overall Progress</span>
                <span className="text-sm font-medium text-gray-900">{result.percentage}%</span>
              </div>
              <Progress value={result.percentage} className="h-3" />
            </div>
          </CardContent>
        </Card>

        {/* Detailed Results */}
        <Tabs defaultValue="review" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="review">Question Review</TabsTrigger>
            <TabsTrigger value="analysis">Performance Analysis</TabsTrigger>
          </TabsList>

          <TabsContent value="review" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Question by Question Review
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {result.detailedResults.map((item, index) => (
                  <div
                    key={item.questionId}
                    className={`p-4 border rounded-lg ${
                      item.isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900">Q{index + 1}</span>
                        <Badge className={getDifficultyColor(item.difficulty)}>
                          {item.difficulty}
                        </Badge>
                        {item.isCorrect ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-600" />
                        )}
                      </div>
                    </div>

                    <p className="text-gray-900 mb-3 font-medium">{item.question}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                      <div>
                        <span className="text-sm font-medium text-gray-600">Your Answer:</span>
                        <div className={`mt-1 p-2 rounded ${
                          item.isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {item.userAnswer || 'No answer provided'}
                        </div>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-600">Correct Answer:</span>
                        <div className="mt-1 p-2 bg-green-100 text-green-800 rounded">
                          {item.correctAnswer}
                        </div>
                      </div>
                    </div>

                    {item.explanation && (
                      <div className="bg-blue-50 p-3 rounded">
                        <span className="text-sm font-medium text-blue-900">Explanation:</span>
                        <p className="text-sm text-blue-800 mt-1">{item.explanation}</p>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analysis" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Difficulty Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {['easy', 'medium', 'hard'].map(difficulty => {
                    const difficultyQuestions = result.detailedResults.filter(r => r.difficulty === difficulty);
                    const correctCount = difficultyQuestions.filter(r => r.isCorrect).length;
                    const totalCount = difficultyQuestions.length;
                    const percentage = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

                    return (
                      <div key={difficulty} className="mb-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className={`capitalize font-medium px-2 py-1 rounded text-sm ${getDifficultyColor(difficulty)}`}>
                            {difficulty}
                          </span>
                          <span className="text-sm font-medium">
                            {correctCount}/{totalCount} ({percentage}%)
                          </span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="w-5 h-5" />
                    Performance Insights
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-sm space-y-2">
                    <div className="flex justify-between">
                      <span>Accuracy Rate:</span>
                      <span className="font-semibold">{result.percentage}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Average Time per Question:</span>
                      <span className="font-semibold">
                        {formatTime(Math.round(result.timeTaken / result.totalQuestions))}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Questions Attempted:</span>
                      <span className="font-semibold">{result.totalQuestions}</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <h4 className="font-medium mb-2">Recommendations:</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {result.percentage < 70 && (
                        <li>• Review the topics you struggled with</li>
                      )}
                      {result.percentage >= 70 && result.percentage < 90 && (
                        <li>• Focus on harder difficulty questions</li>
                      )}
                      {result.percentage >= 90 && (
                        <li>• Excellent work! Try more challenging topics</li>
                      )}
                      <li>• Practice regularly to maintain your skills</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <div className="flex justify-center gap-4">
          <Button variant="outline" onClick={() => navigate('/student/dashboard')}>
            <Home className="w-4 h-4 mr-2" />
            Dashboard
          </Button>
          <Button variant="outline" onClick={handleViewHistory}>
            <TrendingUp className="w-4 h-4 mr-2" />
            View History
          </Button>
          <Button onClick={handleRetryTopic}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Practice More
          </Button>
        </div>
      </div>
    </StudentLayout>
  );
};

export default PracticeTestResult;