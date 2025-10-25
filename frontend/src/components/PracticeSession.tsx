import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Clock, CheckCircle, XCircle, ArrowRight, 
  RotateCcw, Home, Trophy, Target 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

interface Question {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer?: string;
  explanation?: string;
}

interface PracticeSession {
  mode: string;
  questions: Question[];
  timeLimit: number;
  startTime: string;
}

const PracticeSession = () => {
  const navigate = useNavigate();
  const [session, setSession] = useState<PracticeSession | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const sessionData = localStorage.getItem('practiceSession');
    if (sessionData) {
      const parsedSession = JSON.parse(sessionData);
      setSession(parsedSession);
      setTimeLeft(parsedSession.timeLimit);
    } else {
      navigate('/practice');
    }
  }, [navigate]);

  useEffect(() => {
    if (timeLeft > 0 && !showResults) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !showResults) {
      handleSubmit();
    }
  }, [timeLeft, showResults]);

  const handleAnswerSelect = (questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleNext = () => {
    if (currentQuestion < (session?.questions.length || 0) - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    if (!session) return;
    
    setLoading(true);
    try {
      // Calculate results locally for demo
      const totalQuestions = session.questions.length;
      const answeredQuestions = Object.keys(answers).length;
      const timeTaken = session.timeLimit - timeLeft;
      
      // Mock correct answers for demo
      const mockCorrectAnswers: Record<string, string> = {};
      session.questions.forEach(q => {
        mockCorrectAnswers[q.id] = ['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)];
      });
      
      let correctCount = 0;
      const detailedResults = session.questions.map(q => {
        const userAnswer = answers[q.id];
        const correctAnswer = mockCorrectAnswers[q.id];
        const isCorrect = userAnswer === correctAnswer;
        if (isCorrect) correctCount++;
        
        return {
          question: q.question,
          userAnswer: userAnswer || 'Not answered',
          correctAnswer,
          isCorrect,
          explanation: q.explanation || 'No explanation available'
        };
      });
      
      const percentage = Math.round((correctCount / totalQuestions) * 100);
      
      const sessionResults = {
        mode: session.mode,
        score: correctCount,
        totalQuestions,
        percentage,
        timeTaken,
        answeredQuestions,
        detailedResults
      };
      
      setResults(sessionResults);
      setShowResults(true);
      
      // Save to localStorage for history
      const history = JSON.parse(localStorage.getItem('practiceHistory') || '[]');
      history.unshift({
        ...sessionResults,
        completedAt: new Date().toISOString()
      });
      localStorage.setItem('practiceHistory', JSON.stringify(history.slice(0, 50)));
      
      toast.success('Practice session completed!');
    } catch (error) {
      console.error('Error submitting practice:', error);
      toast.error('Failed to submit practice session');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadge = (percentage: number) => {
    if (percentage >= 90) return { text: 'Excellent', color: 'bg-green-500' };
    if (percentage >= 80) return { text: 'Good', color: 'bg-blue-500' };
    if (percentage >= 70) return { text: 'Average', color: 'bg-yellow-500' };
    return { text: 'Needs Improvement', color: 'bg-red-500' };
  };

  if (!session) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (showResults && results) {
    const badge = getScoreBadge(results.percentage);
    
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
              <Trophy className="w-8 h-8 text-purple-600" />
            </div>
            <CardTitle className="text-2xl">Practice Complete!</CardTitle>
            <p className="text-gray-600">{results.mode}</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Score Summary */}
            <div className="text-center space-y-4">
              <div className={`text-6xl font-bold ${getScoreColor(results.percentage)}`}>
                {results.percentage}%
              </div>
              <Badge className={`${badge.color} text-white px-4 py-2`}>
                {badge.text}
              </Badge>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{results.score}</p>
                  <p className="text-sm text-gray-600">Correct</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600">{results.totalQuestions - results.score}</p>
                  <p className="text-sm text-gray-600">Incorrect</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{results.answeredQuestions}</p>
                  <p className="text-sm text-gray-600">Answered</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-600">{formatTime(results.timeTaken)}</p>
                  <p className="text-sm text-gray-600">Time Taken</p>
                </div>
              </div>
            </div>

            {/* Detailed Results */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Question Review</h3>
              <div className="max-h-96 overflow-y-auto space-y-3">
                {results.detailedResults.map((result: any, index: number) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {result.isCorrect ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium mb-2">Q{index + 1}: {result.question}</p>
                        <div className="space-y-1 text-sm">
                          <p>
                            <span className="text-gray-600">Your answer:</span>{' '}
                            <span className={result.isCorrect ? 'text-green-600' : 'text-red-600'}>
                              {result.userAnswer}
                            </span>
                          </p>
                          {!result.isCorrect && (
                            <p>
                              <span className="text-gray-600">Correct answer:</span>{' '}
                              <span className="text-green-600">{result.correctAnswer}</span>
                            </p>
                          )}
                          <p className="text-gray-600 text-xs">{result.explanation}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 justify-center">
              <Button onClick={() => navigate('/practice')} className="flex items-center gap-2">
                <Home className="w-4 h-4" />
                Back to Practice
              </Button>
              <Button variant="outline" onClick={() => window.location.reload()} className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4" />
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQ = session.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / session.questions.length) * 100;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">{session.mode}</h2>
              <p className="text-gray-600">
                Question {currentQuestion + 1} of {session.questions.length}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-600" />
                <span className={`font-mono ${timeLeft < 60 ? 'text-red-600' : 'text-gray-600'}`}>
                  {formatTime(timeLeft)}
                </span>
              </div>
              <Badge variant="outline">
                {Object.keys(answers).length}/{session.questions.length} answered
              </Badge>
            </div>
          </div>
          <Progress value={progress} className="mt-3" />
        </CardContent>
      </Card>

      {/* Question */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {currentQ.question}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {['A', 'B', 'C', 'D'].map((option) => {
            const optionText = currentQ[`option${option}` as keyof Question] as string;
            if (!optionText) return null;
            
            return (
              <button
                key={option}
                onClick={() => handleAnswerSelect(currentQ.id, option)}
                className={`w-full p-4 text-left border rounded-lg transition-colors ${
                  answers[currentQ.id] === option
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className="font-medium">{option})</span> {optionText}
              </button>
            );
          })}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentQuestion === 0}
        >
          Previous
        </Button>
        
        <div className="flex gap-2">
          {currentQuestion === session.questions.length - 1 ? (
            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center gap-2"
            >
              {loading ? 'Submitting...' : 'Submit Practice'}
              <Target className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              className="flex items-center gap-2"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PracticeSession;