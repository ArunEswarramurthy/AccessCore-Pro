import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import StudentLayout from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Clock, CheckCircle, XCircle, ArrowLeft } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

interface Question {
  id: number;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
}

interface Topic {
  id: number;
  name: string;
  type: string;
  section: string;
  subtitle: string;
}

interface PracticeResult {
  id: number;
  score: number;
  totalQuestions: number;
  percentage: number;
  timeTaken: number;
  detailedResults: Array<{
    questionId: number;
    question: string;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
  }>;
}

const PracticeTest = () => {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [result, setResult] = useState<PracticeResult | null>(null);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (topicId) {
      startPracticeTest();
    }
  }, [topicId]);

  const startPracticeTest = async () => {
    try {
      setLoading(true);
      const studentId = localStorage.getItem('studentId') || 'guest';
      
      const response = await axios.post(`http://localhost:5000/api/practice/start/${topicId}`, {
        studentId
      });

      if (response.data.success) {
        setTopic(response.data.topic);
        setQuestions(response.data.questions);
        setStartTime(new Date());
      } else {
        toast.error(response.data.error || "Failed to start practice test");
        navigate('/student/practice');
      }
    } catch (error: any) {
      console.error("Error starting practice test:", error);
      toast.error(error.response?.data?.error || "Failed to start practice test");
      navigate('/student/practice');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionId: number, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length === 0) {
      toast.error("Please answer at least one question before submitting");
      return;
    }

    try {
      setSubmitting(true);
      const studentId = localStorage.getItem('studentId') || 'guest';
      const timeTaken = startTime ? Math.floor((new Date().getTime() - startTime.getTime()) / 1000) : 0;

      const response = await axios.post('http://localhost:5000/api/practice/submit', {
        topicId: parseInt(topicId!),
        studentId,
        answers,
        timeTaken
      });

      if (response.data.success) {
        setResult(response.data.result);
        setShowResults(true);
        toast.success("Practice test submitted successfully!");
      } else {
        toast.error("Failed to submit practice test");
      }
    } catch (error: any) {
      console.error("Error submitting practice test:", error);
      toast.error(error.response?.data?.error || "Failed to submit practice test");
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <StudentLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      </StudentLayout>
    );
  }

  if (showResults && result) {
    return (
      <StudentLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="outline"
              onClick={() => navigate('/student/practice')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Practice
            </Button>
            <h1 className="text-2xl font-bold">Practice Test Results</h1>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                {topic?.name} - Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{result.score}</div>
                  <div className="text-sm text-gray-600">Correct Answers</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-600">{result.totalQuestions}</div>
                  <div className="text-sm text-gray-600">Total Questions</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{result.percentage}%</div>
                  <div className="text-sm text-gray-600">Score</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{formatTime(result.timeTaken)}</div>
                  <div className="text-sm text-gray-600">Time Taken</div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Detailed Results</h3>
                {result.detailedResults.map((item, index) => (
                  <Card key={item.questionId} className={`border-l-4 ${item.isCorrect ? 'border-l-green-500' : 'border-l-red-500'}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        {item.isCorrect ? (
                          <CheckCircle className="w-5 h-5 text-green-500 mt-1" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-500 mt-1" />
                        )}
                        <div className="flex-1">
                          <p className="font-medium mb-2">Q{index + 1}: {item.question}</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                            <div>
                              <span className="font-medium">Your Answer: </span>
                              <span className={item.isCorrect ? 'text-green-600' : 'text-red-600'}>
                                {item.userAnswer || 'Not answered'}
                              </span>
                            </div>
                            <div>
                              <span className="font-medium">Correct Answer: </span>
                              <span className="text-green-600">{item.correctAnswer}</span>
                            </div>
                          </div>
                          {item.explanation && (
                            <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                              <span className="font-medium">Explanation: </span>
                              {item.explanation}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </StudentLayout>
    );
  }

  if (!topic || questions.length === 0) {
    return (
      <StudentLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">No questions available for this topic.</p>
          <Button
            onClick={() => navigate('/student/practice')}
            className="mt-4"
          >
            Back to Practice
          </Button>
        </div>
      </StudentLayout>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const answeredCount = Object.keys(answers).length;

  return (
    <StudentLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">{topic.name}</h1>
            <p className="text-gray-600">{topic.section} - {topic.subtitle}</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline">
              {currentQuestionIndex + 1} of {questions.length}
            </Badge>
            <Badge variant="outline">
              {answeredCount} answered
            </Badge>
          </div>
        </div>

        <Progress value={progress} className="h-2" />

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Question {currentQuestionIndex + 1}</span>
              <Clock className="w-5 h-5 text-gray-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <p className="text-lg">{currentQuestion.question}</p>
              
              <div className="space-y-3">
                {['A', 'B', 'C', 'D'].map((option) => {
                  const optionText = currentQuestion[`option${option}` as keyof Question] as string;
                  if (!optionText) return null;
                  
                  return (
                    <div
                      key={option}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        answers[currentQuestion.id] === option
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => handleAnswerSelect(currentQuestion.id, option)}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          answers[currentQuestion.id] === option
                            ? 'border-blue-500 bg-blue-500 text-white'
                            : 'border-gray-300'
                        }`}>
                          {answers[currentQuestion.id] === option && (
                            <CheckCircle className="w-4 h-4" />
                          )}
                        </div>
                        <span className="font-medium">{option}.</span>
                        <span>{optionText}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
          >
            Previous
          </Button>
          
          <div className="flex gap-2">
            {currentQuestionIndex === questions.length - 1 ? (
              <Button
                onClick={handleSubmit}
                disabled={submitting}
                className="bg-green-600 hover:bg-green-700"
              >
                {submitting ? "Submitting..." : "Submit Test"}
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                disabled={currentQuestionIndex === questions.length - 1}
              >
                Next
              </Button>
            )}
          </div>
        </div>
      </div>
    </StudentLayout>
  );
};

export default PracticeTest;