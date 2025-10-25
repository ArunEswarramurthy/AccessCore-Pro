import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Trophy, 
  Clock, 
  Target, 
  CheckCircle, 
  XCircle, 
  Download, 
  Home, 
  RotateCcw,
  Star,
  TrendingUp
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
  answers: Record<number, string>;
  questions: any[];
  completedAt: string;
  date: string;
}

const AIPracticeResult = () => {
  const navigate = useNavigate();
  const [result, setResult] = useState<TestResult | null>(null);
  const [showAnswers, setShowAnswers] = useState(false);

  useEffect(() => {
    const storedResult = localStorage.getItem('aiPracticeResult');
    if (!storedResult) {
      toast.error('No result data found');
      navigate('/student/practice');
      return;
    }

    setResult(JSON.parse(storedResult));
  }, [navigate]);

  const downloadResult = () => {
    if (!result) return;

    const resultData = {
      studentName: result.studentName,
      testTopic: result.prompt,
      difficulty: result.difficulty,
      score: `${result.score}/${result.totalQuestions}`,
      percentage: `${result.percentage}%`,
      timeSpent: formatTime(result.timeSpent),
      completedAt: new Date(result.completedAt).toLocaleString(),
      questions: result.questions.map((q, index) => ({
        question: q.question,
        yourAnswer: result.answers[index] || 'Not answered',
        correctAnswer: q.correctAnswer,
        isCorrect: result.answers[index] === q.correctAnswer,
        explanation: q.explanation
      }))
    };

    const blob = new Blob([JSON.stringify(resultData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-practice-result-${result.date.replace(/\//g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('Result downloaded successfully!');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getPerformanceColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 70) return 'text-blue-600';
    if (percentage >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getPerformanceMessage = (percentage: number) => {
    if (percentage >= 90) return 'Outstanding! Excellent work!';
    if (percentage >= 70) return 'Great job! Well done!';
    if (percentage >= 50) return 'Good effort! Keep practicing!';
    return 'Keep learning! You can do better!';
  };

  if (!result) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <img src="/AccessCore-Pro-logo.png" alt="AccessCore Pro" className="w-10 h-10" />
            <span className="text-xl font-bold text-blue-600">AccessCore Pro</span>
          </div>
          <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4 ${
            result.percentage >= 80 ? 'bg-green-100' :
            result.percentage >= 60 ? 'bg-blue-100' :
            'bg-yellow-100'
          }`}>
            <Trophy className={`w-10 h-10 ${
              result.percentage >= 80 ? 'text-green-600' :
              result.percentage >= 60 ? 'text-blue-600' :
              'text-yellow-600'
            }`} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Test Complete!</h1>
          <p className="text-lg text-gray-600">{result.prompt}</p>
          <p className={`text-xl font-semibold mt-2 ${getPerformanceColor(result.percentage)}`}>
            {getPerformanceMessage(result.percentage)}
          </p>
        </div>

        {/* Score Cards */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <Target className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <div className="text-2xl font-bold text-blue-600">{result.score}</div>
              <div className="text-sm text-gray-600">Correct</div>
              <div className="text-xs text-gray-500">of {result.totalQuestions}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <TrendingUp className={`w-8 h-8 mx-auto mb-2 ${getPerformanceColor(result.percentage)}`} />
              <div className={`text-2xl font-bold ${getPerformanceColor(result.percentage)}`}>
                {result.percentage}%
              </div>
              <div className="text-sm text-gray-600">Score</div>
              <Progress value={result.percentage} className="mt-2 h-1" />
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <Clock className="w-8 h-8 mx-auto mb-2 text-purple-600" />
              <div className="text-2xl font-bold text-purple-600">
                {formatTime(result.timeSpent)}
              </div>
              <div className="text-sm text-gray-600">Time</div>
              <div className="text-xs text-gray-500">{result.testDuration}m limit</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <Star className="w-8 h-8 mx-auto mb-2 text-yellow-600" />
              <div className="text-2xl font-bold text-yellow-600">
                {result.difficulty.charAt(0).toUpperCase() + result.difficulty.slice(1)}
              </div>
              <div className="text-sm text-gray-600">Level</div>
              <Badge variant="outline" className="mt-1 text-xs">
                {result.questionType.toUpperCase()}
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 justify-center mb-8">
          <Button onClick={downloadResult} className="bg-green-600 hover:bg-green-700">
            <Download className="w-4 h-4 mr-2" />
            Download Result
          </Button>
          <Button onClick={() => setShowAnswers(!showAnswers)} variant="outline">
            {showAnswers ? 'Hide' : 'Show'} Answers
          </Button>
          <Button onClick={() => navigate('/student/ai-practice')} variant="outline">
            <RotateCcw className="w-4 h-4 mr-2" />
            New Test
          </Button>
          <Button onClick={() => navigate('/ai-practice/history')} variant="outline">
            History
          </Button>
          <Button onClick={() => navigate('/student/dashboard')} variant="outline">
            <Home className="w-4 h-4 mr-2" />
            Dashboard
          </Button>
        </div>

        {/* Answer Review */}
        {showAnswers && (
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">Answer Review</h3>
              <div className="space-y-4">
                {result.questions.map((question, index) => {
                  const userAnswer = result.answers[index];
                  const isCorrect = userAnswer === question.correctAnswer;
                  
                  return (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                          isCorrect ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {isCorrect ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-600" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium mb-2">
                            Q{index + 1}: {question.question}
                          </h4>
                          
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2">
                              <span>Your answer:</span>
                              <Badge variant={isCorrect ? "default" : "destructive"}>
                                {userAnswer || 'Not answered'}
                              </Badge>
                            </div>
                            
                            {!isCorrect && (
                              <div className="flex items-center gap-2">
                                <span>Correct answer:</span>
                                <Badge className="bg-green-600">
                                  {question.correctAnswer}
                                </Badge>
                              </div>
                            )}
                            
                            <div className="mt-2 p-3 bg-gray-50 rounded text-sm">
                              <strong>Explanation:</strong> {question.explanation}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AIPracticeResult;