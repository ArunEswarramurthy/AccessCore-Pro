import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Clock, CheckCircle, AlertCircle, ArrowLeft, ArrowRight, Flag } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

interface Question {
  id: number;
  question: string;
  questionType: 'mcq' | 'coding';
  options?: { A: string; B: string; C: string; D: string };
  difficulty: 'easy' | 'medium' | 'hard';
  constraints?: string;
}

interface PracticeSession {
  topicId: number;
  topicName: string;
  questions: Question[];
  totalQuestions: number;
  startTime: number;
}

const PracticeTestInterface = () => {
  const [session, setSession] = useState<PracticeSession | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [loading, setLoading] = useState(false);
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<number>>(new Set());

  const navigate = useNavigate();
  const studentId = localStorage.getItem('studentId') || 'student123';

  useEffect(() => {
    const sessionData = localStorage.getItem('practiceSession');
    if (!sessionData) {
      toast.error("No practice session found");
      navigate('/student/practice-topics');
      return;
    }

    const parsedSession = JSON.parse(sessionData);
    setSession(parsedSession);
  }, [navigate]);

  useEffect(() => {
    if (!session) return;

    const interval = setInterval(() => {
      setTimeElapsed(Math.floor((Date.now() - session.startTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [session]);

  const currentQuestion = session?.questions[currentQuestionIndex];
  const progress = session ? ((currentQuestionIndex + 1) / session.totalQuestions) * 100 : 0;

  const handleAnswerChange = (questionId: number, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const toggleFlag = (questionId: number) => {
    setFlaggedQuestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  const goToQuestion = (index: number) => {
    if (index >= 0 && index < (session?.totalQuestions || 0)) {
      setCurrentQuestionIndex(index);
    }
  };

  const handleSubmit = async () => {
    if (!session) return;

    const unansweredCount = session.questions.length - Object.keys(answers).length;
    if (unansweredCount > 0) {
      const confirmed = confirm(
        `You have ${unansweredCount} unanswered questions. Are you sure you want to submit?`
      );
      if (!confirmed) return;
    }

    try {
      setLoading(true);
      const response = await axios.post('http://localhost:5000/api/enhanced-practice/student/submit', {
        topicId: session.topicId,
        studentId,
        answers,
        timeTaken: timeElapsed
      });

      // Store result for display
      localStorage.setItem('practiceResult', JSON.stringify(response.data.data));
      localStorage.removeItem('practiceSession');

      navigate('/student/practice-result');
    } catch (error: any) {
      console.error("Error submitting practice:", error);
      toast.error(error.response?.data?.error || "Failed to submit practice test");
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getQuestionStatus = (questionId: number) => {
    if (answers[questionId]) return 'answered';
    if (flaggedQuestions.has(questionId)) return 'flagged';
    return 'unanswered';
  };

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => {
                  if (confirm("Are you sure you want to exit? Your progress will be lost.")) {
                    localStorage.removeItem('practiceSession');
                    navigate('/student/practice-topics');
                  }
                }}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Exit
              </Button>
              <div>
                <h1 className="text-xl font-semibold">{session.topicName}</h1>
                <p className="text-sm text-gray-600">Practice Test</p>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4" />
                <span className="font-mono">{formatTime(timeElapsed)}</span>
              </div>
              <div className="text-sm">
                Question {currentQuestionIndex + 1} of {session.totalQuestions}
              </div>
              <Progress value={progress} className="w-32" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Navigation */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-2">
                  {session.questions.map((question, index) => {
                    const status = getQuestionStatus(question.id);
                    return (
                      <button
                        key={question.id}
                        onClick={() => goToQuestion(index)}
                        className={`
                          w-10 h-10 rounded text-sm font-medium border-2 transition-all
                          ${index === currentQuestionIndex 
                            ? 'border-blue-500 bg-blue-500 text-white' 
                            : status === 'answered'
                            ? 'border-green-500 bg-green-100 text-green-800'
                            : status === 'flagged'
                            ? 'border-yellow-500 bg-yellow-100 text-yellow-800'
                            : 'border-gray-300 bg-white text-gray-600 hover:border-gray-400'
                          }
                        `}
                      >
                        {index + 1}
                      </button>
                    );
                  })}
                </div>
                
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-100 border-2 border-green-500 rounded"></div>
                    <span>Answered ({Object.keys(answers).length})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-100 border-2 border-yellow-500 rounded"></div>
                    <span>Flagged ({flaggedQuestions.size})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-white border-2 border-gray-300 rounded"></div>
                    <span>Not Visited ({session.totalQuestions - Object.keys(answers).length - flaggedQuestions.size})</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Question Content */}
          <div className="lg:col-span-3">
            {currentQuestion && (
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex gap-2">
                      <Badge variant={currentQuestion.questionType === 'mcq' ? 'default' : 'secondary'}>
                        {currentQuestion.questionType.toUpperCase()}
                      </Badge>
                      <Badge className={getDifficultyColor(currentQuestion.difficulty)}>
                        {currentQuestion.difficulty}
                      </Badge>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleFlag(currentQuestion.id)}
                      className={flaggedQuestions.has(currentQuestion.id) ? 'text-yellow-600' : 'text-gray-400'}
                    >
                      <Flag className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h2 className="text-lg font-medium mb-4">
                      Q{currentQuestionIndex + 1}: {currentQuestion.question}
                    </h2>
                    
                    {currentQuestion.constraints && (
                      <div className="bg-blue-50 p-4 rounded-lg mb-4">
                        <h3 className="font-medium text-blue-900 mb-2">Constraints:</h3>
                        <p className="text-sm text-blue-800">{currentQuestion.constraints}</p>
                      </div>
                    )}
                  </div>

                  {currentQuestion.questionType === 'mcq' && currentQuestion.options ? (
                    <RadioGroup
                      value={answers[currentQuestion.id] || ""}
                      onValueChange={(value) => handleAnswerChange(currentQuestion.id, value)}
                    >
                      {Object.entries(currentQuestion.options).map(([key, value]) => (
                        <div key={key} className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
                          <RadioGroupItem value={key} id={`option-${key}`} />
                          <Label htmlFor={`option-${key}`} className="flex-1 cursor-pointer">
                            <span className="font-medium mr-2">{key}.</span>
                            {value}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  ) : (
                    <div>
                      <Label htmlFor="coding-answer" className="text-sm font-medium">
                        Your Solution:
                      </Label>
                      <Textarea
                        id="coding-answer"
                        placeholder="Write your code solution here..."
                        value={answers[currentQuestion.id] || ""}
                        onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                        rows={10}
                        className="mt-2 font-mono"
                      />
                    </div>
                  )}

                  {/* Navigation */}
                  <div className="flex justify-between items-center pt-6 border-t">
                    <Button
                      variant="outline"
                      onClick={() => goToQuestion(currentQuestionIndex - 1)}
                      disabled={currentQuestionIndex === 0}
                    >
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Previous
                    </Button>

                    <div className="flex gap-2">
                      {currentQuestionIndex === session.totalQuestions - 1 ? (
                        <Button
                          onClick={handleSubmit}
                          disabled={loading}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          {loading ? "Submitting..." : "Submit Test"}
                        </Button>
                      ) : (
                        <Button
                          onClick={() => goToQuestion(currentQuestionIndex + 1)}
                        >
                          Next
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PracticeTestInterface;