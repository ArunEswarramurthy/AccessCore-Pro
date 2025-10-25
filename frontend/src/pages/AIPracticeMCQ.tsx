import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Clock, Check, X, ChevronLeft, ChevronRight, Timer, BookOpen } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Question {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

interface TestData {
  questions: Question[];
  questionType: string;
  prompt: string;
  testDuration: number;
  difficulty: string;
  studentName: string;
  studentId: string;
}

const AIPracticeMCQ = () => {
  const navigate = useNavigate();
  const [testData, setTestData] = useState<TestData | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    const storedTest = localStorage.getItem('aiGeneratedQuestions');
    if (!storedTest) {
      toast.error('No test data found');
      navigate('/ai-practice');
      return;
    }

    try {
      const data = JSON.parse(storedTest);
      console.log('✅ Test data loaded successfully');
      console.log('📊 Questions count:', data.questions?.length);
      console.log('🎯 Question type:', data.questionType);
      console.log('📝 Prompt:', data.prompt);
      
      if (!data.questions || data.questions.length === 0) {
        console.error('❌ No questions found in data:', data);
        toast.error('No questions found in test data');
        navigate('/ai-practice');
        return;
      }
      
      // Verify question structure
      const firstQuestion = data.questions[0];
      console.log('🔍 First question structure:', {
        hasQuestion: !!firstQuestion.question,
        hasOptions: !!firstQuestion.options,
        optionsCount: firstQuestion.options?.length,
        hasCorrectAnswer: !!firstQuestion.correctAnswer,
        hasExplanation: !!firstQuestion.explanation
      });
      
      // Ensure the data structure matches what the component expects
      const formattedData = {
        questions: data.questions,
        questionType: data.questionType || 'mcq',
        prompt: data.prompt || 'AI Generated Test',
        testDuration: data.testDuration || 30,
        difficulty: data.difficulty || 'medium',
        studentName: data.studentName || localStorage.getItem('studentName') || 'Student',
        studentId: data.studentId || localStorage.getItem('studentId') || 'student_' + Date.now()
      };
      
      setTestData(formattedData);
      setTimeLeft(formattedData.testDuration * 60);
    } catch (error) {
      console.error('Error parsing test data:', error);
      toast.error('Invalid test data');
      navigate('/ai-practice');
    }
  }, [navigate]);

  useEffect(() => {
    if (timeLeft > 0 && !isSubmitted) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !isSubmitted) {
      handleSubmit();
    }
  }, [timeLeft, isSubmitted]);

  const handleAnswerSelect = (answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion]: answer
    }));
  };

  const handleSubmit = async () => {
    if (!testData) return;

    const score = testData.questions.reduce((acc, question, index) => {
      return acc + (answers[index] === question.correctAnswer ? 1 : 0);
    }, 0);

    const percentage = Math.round((score / testData.questions.length) * 100);
    const timeSpent = (testData.testDuration * 60) - timeLeft;

    const result = {
      id: Date.now(),
      studentId: testData.studentId,
      studentName: testData.studentName,
      prompt: testData.prompt,
      questionType: testData.questionType,
      difficulty: testData.difficulty,
      score,
      totalQuestions: testData.questions.length,
      percentage,
      timeSpent,
      testDuration: testData.testDuration,
      answers,
      questions: testData.questions,
      completedAt: new Date().toISOString(),
      date: new Date().toLocaleDateString()
    };

    // Save to localStorage for history
    const existingHistory = JSON.parse(localStorage.getItem('aiPracticeHistory') || '[]');
    existingHistory.unshift(result);
    localStorage.setItem('aiPracticeHistory', JSON.stringify(existingHistory));

    // Save to backend
    try {
      await fetch('http://localhost:5000/api/ai-practice/save-result', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result)
      });
    } catch (error) {
      console.error('Failed to save result to backend:', error);
    }

    localStorage.setItem('aiPracticeResult', JSON.stringify(result));
    setIsSubmitted(true);
    navigate('/ai-practice/result');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!testData) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading test...</p>
        </div>
      </div>
    );
  }

  const progress = ((currentQuestion + 1) / testData.questions.length) * 100;
  const question = testData.questions[currentQuestion];
  
  // Safety check for question structure
  if (!question || !question.options) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Question not found or invalid format</p>
          <p className="text-gray-600 mb-4">Debug: {JSON.stringify(question)}</p>
          <Button onClick={() => navigate('/ai-practice')}>Back to Generator</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-blue-600">AccessCore Pro</span>
              </div>
              <div className="h-6 w-px bg-gray-300"></div>
              <div>
                <h1 className="font-semibold text-gray-900">{testData.prompt}</h1>
                <p className="text-sm text-gray-500">Question {currentQuestion + 1} of {testData.questions.length}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium ${
                timeLeft < 300 ? 'bg-red-100 text-red-700' : 
                timeLeft < 600 ? 'bg-yellow-100 text-yellow-700' : 
                'bg-green-100 text-green-700'
              }`}>
                <Timer className="w-4 h-4" />
                {formatTime(timeLeft)}
              </div>
              <div className="text-sm font-medium text-gray-600">
                {Math.round(progress)}% Complete
              </div>
            </div>
          </div>
          
          <div className="mt-3">
            <Progress value={progress} className="h-1.5" />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        {/* Question Card */}
        <Card className="mb-6">
          <CardContent className="p-8">
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                  {currentQuestion + 1}
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Question {currentQuestion + 1}</h2>
              </div>
              
              <div className="bg-gray-50 p-6 rounded-lg">
                <p className="text-lg text-gray-800 leading-relaxed">
                  {question.question}
                </p>
              </div>
            </div>

            {/* Options */}
            <div className="space-y-3 mb-8">
              {question.options && question.options.map((option, index) => {
                const optionLetter = option.charAt(0);
                const isSelected = answers[currentQuestion] === optionLetter;
                
                return (
                  <label
                    key={index}
                    className={`block p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="radio"
                        name={`question-${currentQuestion}`}
                        value={optionLetter}
                        checked={isSelected}
                        onChange={() => handleAnswerSelect(optionLetter)}
                        className="sr-only"
                      />
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        isSelected 
                          ? 'border-blue-500 bg-blue-500' 
                          : 'border-gray-300'
                      }`}>
                        {isSelected && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <span className={`flex-1 ${
                        isSelected ? 'text-blue-900 font-medium' : 'text-gray-700'
                      }`}>
                        <span className="font-medium mr-2">{optionLetter})</span>
                        {option.includes(')') ? option.substring(option.indexOf(')') + 1).trim() : option}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center pt-6 border-t border-gray-200">
              <Button
                variant="outline"
                onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                disabled={currentQuestion === 0}
                className="flex items-center gap-2"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </Button>

              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                {Object.keys(answers).length} answered
                <span className="mx-2">•</span>
                <span className="w-2 h-2 bg-gray-300 rounded-full"></span>
                {testData.questions.length - Object.keys(answers).length} remaining
              </div>

              {currentQuestion === testData.questions.length - 1 ? (
                <Button
                  onClick={handleSubmit}
                  className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
                  disabled={Object.keys(answers).length !== testData.questions.length}
                >
                  <Check className="w-4 h-4" />
                  Submit Test
                </Button>
              ) : (
                <Button
                  onClick={() => setCurrentQuestion(Math.min(testData.questions.length - 1, currentQuestion + 1))}
                  className="flex items-center gap-2"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Question Navigator */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-medium text-gray-900 mb-4">Question Navigator</h3>
            <div className="flex flex-wrap gap-2">
              {testData.questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentQuestion(index)}
                  className={`w-10 h-10 rounded-lg font-medium transition-all ${
                    index === currentQuestion
                      ? 'bg-blue-600 text-white'
                      : answers[index]
                      ? 'bg-green-100 text-green-700 border border-green-300'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AIPracticeMCQ;