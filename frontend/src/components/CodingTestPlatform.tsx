import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import './ModernCodingPlatform.css';
import { 
  Play, Send, Clock, Code, FileText, Terminal, CheckCircle, XCircle, 
  AlertCircle, Maximize2, Minimize2, Bug, Zap, Edit, Trophy, Target, Cpu,
  Monitor, Moon, Sun, Copy, Lightbulb
} from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { API_BASE_URL } from '@/config/api';

interface CodingTestPlatformProps {
  questions: any[];
  testDuration: number;
  onSubmit: (answers: any) => void;
  testName: string;
}

const CodingTestPlatform: React.FC<CodingTestPlatformProps> = ({
  questions, testDuration, onSubmit, testName
}) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeLeft, setTimeLeft] = useState(testDuration * 60);
  const [selectedLanguage, setSelectedLanguage] = useState<Record<number, string>>({});
  const [code, setCode] = useState<Record<number, string>>({});
  const [customInput, setCustomInput] = useState('');
  const [testResults, setTestResults] = useState<Record<number, any>>({});
  const [customResults, setCustomResults] = useState<Record<number, any>>({});
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testRunCount, setTestRunCount] = useState<Record<number, number>>({});
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [leftPanelWidth, setLeftPanelWidth] = useState(45);
  const [submittedQuestions, setSubmittedQuestions] = useState<Set<number>>(new Set());
  const [performance, setPerformance] = useState({ cpu: 0, memory: 0 });
  const [showPasscodeDialog, setShowPasscodeDialog] = useState(false);
  const [supervisorPasscode, setSupervisorPasscode] = useState('');
  const [isValidatingPasscode, setIsValidatingPasscode] = useState(false);
  const [totalTestDuration] = useState(testDuration * 60);
  
  const codeEditorRef = useRef<HTMLTextAreaElement>(null);

  // Enhanced timer with visual warnings and auto-submit
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Performance monitoring
  useEffect(() => {
    const updatePerformance = () => {
      // @ts-ignore
      if (navigator.deviceMemory) {
        // @ts-ignore
        setPerformance(prev => ({ ...prev, memory: navigator.deviceMemory }));
      }
    };
    updatePerformance();
    const interval = setInterval(updatePerformance, 5000);
    return () => clearInterval(interval);
  }, []);

  // Initialize default language for each question
  useEffect(() => {
    const defaultLanguages: Record<number, string> = {};
    questions.forEach((q, index) => {
      if (q.allowedLanguages && q.allowedLanguages.length > 0) {
        defaultLanguages[index] = q.allowedLanguages[0];
      }
    });
    setSelectedLanguage(defaultLanguages);
  }, [questions]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeStatus = () => {
    if (timeLeft < 300) return 'critical';
    if (timeLeft < 900) return 'warning';
    return 'normal';
  };

  const handleDryRun = async () => {
    if (!code[currentQuestion]?.trim()) {
      toast({
        title: "⚠️ No Code Found",
        description: "Please write some code before running",
        variant: "destructive",
      });
      return;
    }

    setIsRunning(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/coding/execute-custom`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code[currentQuestion],
          language: selectedLanguage[currentQuestion],
          customInput: customInput
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setCustomResults(prev => ({ ...prev, [currentQuestion]: result.result }));
        toast({
          title: "✅ Execution Complete",
          description: "Code executed successfully with custom input",
        });
      } else {
        setCustomResults(prev => ({ 
          ...prev, 
          [currentQuestion]: { 
            success: false, 
            error: result.error || 'Execution failed',
            output: null 
          } 
        }));
        toast({
          title: "❌ Execution Failed",
          description: result.error || "Code execution failed",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Dry run error:', error);
      toast({
        title: "🔥 System Error",
        description: "Failed to execute code - please try again",
        variant: "destructive",
      });
    } finally {
      setIsRunning(false);
    }
  };

  const handleTestRun = async () => {
    const currentCount = testRunCount[currentQuestion] || 0;
    if (currentCount >= 25) {
      toast({
        title: "🚫 Limit Reached",
        description: "Maximum test runs (25) reached for this question",
        variant: "destructive",
      });
      return;
    }

    if (!code[currentQuestion]?.trim()) {
      toast({
        title: "⚠️ No Code Found",
        description: "Please write some code before testing",
        variant: "destructive",
      });
      return;
    }

    setIsRunning(true);
    try {
      const currentQ = questions[currentQuestion];
      const isAIPractice = testName.includes('AI Practice');
      
      let response;
      if (isAIPractice) {
        // Use AI practice endpoint
        response = await fetch(`${API_BASE_URL}/api/coding/ai-practice/dry-run`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionId: currentQ.id,
            code: code[currentQuestion],
            language: selectedLanguage[currentQuestion],
            sampleTestCases: currentQ.sampleTestCases,
            hiddenTestCases: currentQ.hiddenTestCases
          })
        });
      } else {
        // Use regular endpoint
        response = await fetch(`${API_BASE_URL}/api/coding/dry-run`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionId: currentQ.id,
            code: code[currentQuestion],
            language: selectedLanguage[currentQuestion]
          })
        });
      }

      const result = await response.json();
      
      setTestResults(prev => ({ ...prev, [currentQuestion]: result }));
      setTestRunCount(prev => ({ ...prev, [currentQuestion]: currentCount + 1 }));
      
      if (result.success) {
        toast({
          title: "🎯 Test Complete",
          description: `Passed ${result.summary?.passed || 0}/${result.summary?.total || 0} test cases`,
        });
      } else {
        toast({
          title: "⚠️ Test Failed",
          description: result.error || `Only ${result.summary?.passed || 0}/${result.summary?.total || 0} test cases passed`,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Test run error:', error);
      toast({
        title: "🔥 System Error",
        description: "Failed to run tests - please try again",
        variant: "destructive",
      });
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitSolution = async () => {
    if (!code[currentQuestion]?.trim()) {
      toast({
        title: "⚠️ No Code Found",
        description: "Please write some code before submitting",
        variant: "destructive",
      });
      return;
    }

    const confirmed = window.confirm(
      "🚀 SUBMIT SOLUTION?\n\n" +
      "⚡ Your code will be evaluated against all test cases\n" +
      "🔒 Solution will be locked after submission\n" +
      "📊 Results will be calculated immediately\n\n" +
      "Continue with submission?"
    );
    
    if (!confirmed) return;

    setIsSubmitting(true);
    
    try {
      const currentQ = questions[currentQuestion];
      const isAIPractice = testName.includes('AI Practice');
      
      let response;
      if (isAIPractice) {
        // Use AI practice endpoint
        response = await fetch(`${API_BASE_URL}/api/coding/ai-practice/submit-solution`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionId: currentQ.id,
            code: code[currentQuestion],
            language: selectedLanguage[currentQuestion],
            sampleTestCases: currentQ.sampleTestCases,
            hiddenTestCases: currentQ.hiddenTestCases,
            marks: currentQ.marks
          })
        });
      } else {
        // Use regular endpoint
        response = await fetch(`${API_BASE_URL}/api/coding/submit-solution`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionId: currentQ.id,
            code: code[currentQuestion],
            language: selectedLanguage[currentQuestion]
          })
        });
      }

      const result = await response.json();
      
      setTestResults(prev => ({ ...prev, [currentQuestion]: result }));
      setSubmittedQuestions(prev => new Set([...prev, currentQuestion]));
      
      const maxMarks = currentQ?.marks || 10;
      const earnedMarks = result.score || Math.round((result.summary?.passed || 0) / (result.summary?.total || 1) * maxMarks);
      const percentage = Math.round((result.summary?.passed || 0) / (result.summary?.total || 1) * 100);
      
      let grade = 'F';
      if (percentage >= 90) grade = 'A+';
      else if (percentage >= 80) grade = 'A';
      else if (percentage >= 70) grade = 'B+';
      else if (percentage >= 60) grade = 'B';
      else if (percentage >= 50) grade = 'C';
      else if (percentage >= 40) grade = 'D';
      
      const codingResult = {
        submissionId: result.submissionId || Date.now(),
        questionNumber: currentQuestion + 1,
        questionName: currentQ?.title || `Problem ${currentQuestion + 1}`,
        problemStatement: currentQ?.problemStatement || 'Coding Problem',
        testCasesPassed: result.summary?.passed || 0,
        totalTestCases: result.summary?.total || 0,
        score: earnedMarks,
        maxScore: maxMarks,
        language: selectedLanguage[currentQuestion],
        status: result.summary?.passed === result.summary?.total ? 'All Passed' : 
               result.summary?.passed > 0 ? 'Partially Passed' : 'Failed',
        grade: grade,
        percentage: percentage,
        userCode: code[currentQuestion],
        testResults: result.results?.map((testResult, index) => ({
          testCaseNumber: index + 1,
          input: testResult.input || '',
          expectedOutput: testResult.expectedOutput || '',
          actualOutput: testResult.actualOutput || '',
          passed: testResult.passed || false,
          error: testResult.error || null,
          executionTime: testResult.executionTime || 0,
          status: testResult.passed ? 'PASS' : 'FAIL'
        })) || [],
        executionTime: result.detailedResults?.executionTime || 0,
        memoryUsed: result.detailedResults?.memoryUsed || 0,
        errorMessage: result.error || null,
        submittedAt: new Date().toISOString(),
        compilationError: result.detailedResults?.compilationError || false,
        runtimeError: result.detailedResults?.runtimeError || false
      };
      
      const answers = {
        [currentQuestion]: {
          code: code[currentQuestion],
          language: selectedLanguage[currentQuestion],
          result: result,
          codingResult: codingResult
        }
      };
      
      // Save to localStorage for immediate result display
      const testResultData = {
        testId: 'coding_test_' + Date.now(),
        testName: testName,
        totalScore: earnedMarks,
        maxScore: maxMarks,
        percentage: percentage,
        hasCodingQuestions: true,
        hasMCQQuestions: false,
        codingResults: [codingResult],
        mcqResults: {
          totalQuestions: 0,
          correctAnswers: 0,
          unansweredCount: 0,
          questions: []
        }
      };
      
      localStorage.setItem(`test_result_${testResultData.testId}`, JSON.stringify(testResultData));
      
      onSubmit(answers);
      
      const resultMessage = 
        `🎉 SUBMISSION SUCCESSFUL!\n\n` +
        `📊 RESULTS:\n` +
        `✅ Test Cases: ${result.summary?.passed || 0}/${result.summary?.total || 0}\n` +
        `🏆 Score: ${earnedMarks}/${maxMarks}\n` +
        `📈 Percentage: ${percentage}%\n` +
        `🎯 Grade: ${grade}\n\n` +
        `🔒 Solution is now locked and cannot be edited.`;
      
      alert(resultMessage);
      
      toast({
        title: "🎉 Solution Submitted!",
        description: `Grade: ${grade} | ${earnedMarks}/${maxMarks} marks | ${result.summary?.passed || 0}/${result.summary?.total || 0} test cases passed`,
      });
      
    } catch (error) {
      console.error('Submission error:', error);
      
      setSubmittedQuestions(prev => {
        const newSet = new Set(prev);
        newSet.delete(currentQuestion);
        return newSet;
      });
      
      toast({
        title: "🔥 Submission Failed",
        description: "Failed to submit solution - please try again",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTimeUp = () => {
    toast({
      title: "⏰ Time's Up!",
      description: "Test time has ended. Enter supervisor passcode to submit.",
      variant: "destructive",
    });
    setShowPasscodeDialog(true);
  };

  const handleManualSubmit = () => {
    const timeElapsed = (totalTestDuration - timeLeft) / totalTestDuration;
    if (timeElapsed >= 0.9) {
      setShowPasscodeDialog(true);
    } else {
      toast({
        title: "🚫 Cannot Submit Yet",
        description: `Complete 90% of test duration first. Currently ${Math.round(timeElapsed * 100)}% completed.`,
        variant: "destructive",
      });
    }
  };

  const validateSupervisorPasscode = async () => {
    if (!supervisorPasscode.trim()) {
      toast({
        title: "❌ Error",
        description: "Please enter the supervisor passcode.",
        variant: "destructive",
      });
      return;
    }

    setIsValidatingPasscode(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/passcode/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          code: supervisorPasscode,
          type: 'supervisor'
        }),
      });

      const data = await response.json();
      if (data.valid) {
        setShowPasscodeDialog(false);
        setSupervisorPasscode('');
        handleAutoSubmit();
      } else {
        toast({
          title: "❌ Invalid Passcode",
          description: data.message || "The supervisor passcode is incorrect.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Passcode validation error:', error);
      toast({
        title: "🔥 Error",
        description: "Failed to validate passcode. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsValidatingPasscode(false);
    }
  };

  const handleAutoSubmit = async () => {
    const allAnswers: Record<number, any> = {};
    const allCodingResults: any[] = [];
    let totalScore = 0;
    let totalMaxScore = 0;
    
    questions.forEach((q, index) => {
      if (code[index]) {
        const testResult = testResults[index];
        const earnedMarks = testResult?.score || 0;
        const maxMarks = q?.marks || 10;
        const percentage = testResult?.summary ? 
          Math.round((testResult.summary.passed / testResult.summary.total) * 100) : 0;
        
        let grade = 'F';
        if (percentage >= 90) grade = 'A+';
        else if (percentage >= 80) grade = 'A';
        else if (percentage >= 70) grade = 'B+';
        else if (percentage >= 60) grade = 'B';
        else if (percentage >= 50) grade = 'C';
        else if (percentage >= 40) grade = 'D';
        
        const codingResult = {
          submissionId: testResult?.submissionId || Date.now() + index,
          questionNumber: index + 1,
          questionName: q?.title || `Problem ${index + 1}`,
          problemStatement: q?.problemStatement || 'Coding Problem',
          testCasesPassed: testResult?.summary?.passed || 0,
          totalTestCases: testResult?.summary?.total || 0,
          score: earnedMarks,
          maxScore: maxMarks,
          language: selectedLanguage[index],
          status: testResult?.summary?.passed === testResult?.summary?.total ? 'All Passed' : 
                 testResult?.summary?.passed > 0 ? 'Partially Passed' : 'Failed',
          grade: grade,
          percentage: percentage,
          userCode: code[index],
          testResults: testResult?.results?.map((result: any, tcIndex: number) => ({
            testCaseNumber: tcIndex + 1,
            input: result.input || '',
            expectedOutput: result.expectedOutput || '',
            actualOutput: result.actualOutput || '',
            passed: result.passed || false,
            error: result.error || null,
            executionTime: result.executionTime || 0,
            status: result.passed ? 'PASS' : 'FAIL'
          })) || [],
          executionTime: testResult?.detailedResults?.executionTime || 0,
          memoryUsed: testResult?.detailedResults?.memoryUsed || 0,
          errorMessage: testResult?.error || null,
          submittedAt: new Date().toISOString(),
          compilationError: testResult?.detailedResults?.compilationError || false,
          runtimeError: testResult?.detailedResults?.runtimeError || false
        };
        
        allAnswers[index] = {
          code: code[index],
          language: selectedLanguage[index],
          codingResult: codingResult
        };
        
        allCodingResults.push(codingResult);
        totalScore += earnedMarks;
        totalMaxScore += maxMarks;
      }
    });
    
    // Save comprehensive test results to localStorage
    const testResultData = {
      testId: 'coding_test_auto_' + Date.now(),
      testName: testName,
      totalScore: totalScore,
      maxScore: totalMaxScore,
      percentage: totalMaxScore > 0 ? Math.round((totalScore / totalMaxScore) * 100) : 0,
      hasCodingQuestions: true,
      hasMCQQuestions: false,
      codingResults: allCodingResults,
      mcqResults: {
        totalQuestions: 0,
        correctAnswers: 0,
        unansweredCount: 0,
        questions: []
      }
    };
    
    localStorage.setItem(`test_result_${testResultData.testId}`, JSON.stringify(testResultData));
    
    await onSubmit(allAnswers);
  };

  const currentQ = questions[currentQuestion];
  const currentTestResult = testResults[currentQuestion];
  const currentCustomResult = customResults[currentQuestion];
  const isCurrentQuestionSubmitted = submittedQuestions.has(currentQuestion);

  return (
    <div className={`modern-coding-platform ${isDarkMode ? 'dark' : 'light'} ${isFullscreen ? 'fullscreen' : ''}`}>
      {/* Enhanced Header */}
      <div className="platform-header">
        <div className="header-left">
          <div className="platform-logo">
            <div className="logo-icon">
              <img src="/AccessCore Pro.png" alt="AccessCore Pro" className="w-8 h-8" />
            </div>
            <div className="platform-info">
              <h1 className="platform-title">{testName}</h1>
              <p className="platform-subtitle">AccessCore Pro Advanced Coding Assessment</p>
            </div>
          </div>
          
          <div className={`timer-display ${getTimeStatus()}`}>
            <Clock className="w-5 h-5" />
            <span className="timer-text">{formatTime(timeLeft)}</span>
            {timeLeft < 300 && <div className="timer-pulse" />}
          </div>
        </div>

        <div className="header-right">
          <div className="performance-monitor">
            <Monitor className="w-4 h-4" />
            <span className="performance-text">CPU: {performance.cpu}%</span>
          </div>
          
          <div className="progress-indicator">
            <Target className="w-4 h-4" />
            <span>{Object.keys(code).filter(k => code[parseInt(k)]?.trim()).length}/{questions.length}</span>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="theme-toggle"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="fullscreen-toggle"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      <div className="platform-body">
        {/* Enhanced Question Navigation */}
        <div className="question-sidebar">
          <div className="sidebar-header">
            <div className="sidebar-title">Questions</div>
            <div className="sidebar-subtitle">{questions.length} Total</div>
          </div>
          
          <div className="question-list">
            {questions.map((_, index) => {
              const hasCode = code[index]?.trim();
              const hasResult = testResults[index];
              const isSubmitted = submittedQuestions.has(index);
              
              return (
                <button
                  key={index}
                  onClick={() => setCurrentQuestion(index)}
                  className={`question-item ${currentQuestion === index ? 'active' : ''} ${
                    isSubmitted ? 'submitted' : 
                    hasResult?.success ? 'completed' : 
                    hasCode ? 'in-progress' : 'not-started'
                  }`}
                >
                  <div className="question-number">{index + 1}</div>
                  <div className="question-status">
                    {isSubmitted ? <Send className="w-3 h-3" /> :
                     hasResult?.success ? <CheckCircle className="w-3 h-3" /> :
                     hasCode ? <Edit className="w-3 h-3" /> :
                     <div className="status-dot" />}
                  </div>
                  {currentQuestion === index && <div className="active-indicator" />}
                </button>
              );
            })}
          </div>
          
          <div className="progress-summary">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${(Object.keys(code).filter(k => code[parseInt(k)]?.trim()).length / questions.length) * 100}%` }}
              />
            </div>
            <div className="progress-text">
              {Object.keys(code).filter(k => code[parseInt(k)]?.trim()).length}/{questions.length} Started
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="main-content">
          {/* Problem Panel */}
          <div className="problem-panel" style={{ width: `${leftPanelWidth}%` }}>
            <Tabs defaultValue="problem" className="panel-tabs">
              <TabsList className="tabs-header">
                <TabsTrigger value="problem" className="tab-item">
                  <FileText className="w-4 h-4" />
                  Problem
                </TabsTrigger>
                <TabsTrigger value="testcases" className="tab-item">
                  <Terminal className="w-4 h-4" />
                  Test Cases
                </TabsTrigger>
                <TabsTrigger value="hints" className="tab-item">
                  <Bug className="w-4 h-4" />
                  Hints
                </TabsTrigger>
              </TabsList>

              <TabsContent value="problem" className="tab-content">
                <div className="problem-content">
                  <div className="problem-header">
                    <h2 className="problem-title">Problem {currentQuestion + 1}</h2>
                    <div className="problem-meta">
                      <Badge variant="default" className="points-badge">
                        {currentQ?.marks || 0} points
                      </Badge>
                      <Badge variant="outline" className="difficulty-badge">
                        {currentQ?.difficulty || 'Medium'}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="problem-statement whitespace-pre-wrap leading-relaxed p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-l-4 border-blue-500">
                    {currentQ?.problemStatement}
                  </div>

                  {currentQ?.constraints && (
                    <div className="constraints-section">
                      <div className="section-header">
                        <AlertCircle className="w-5 h-5" />
                        <h4>Constraints</h4>
                      </div>
                      <div className="constraints-content whitespace-pre-wrap leading-relaxed p-3 bg-yellow-50 rounded border-l-4 border-yellow-400">
                        {currentQ.constraints}
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="testcases" className="tab-content">
                <div className="testcases-content">
                  <div className="section-header">
                    <h3>Sample Test Cases</h3>
                    <p>Use these examples to understand the expected format</p>
                  </div>
                  
                  {currentQ?.sampleTestCases?.map((testCase: any, index: number) => (
                    <Card key={index} className="testcase-card">
                      <CardContent className="testcase-content">
                        <div className="testcase-header">
                          <div className="testcase-number">{index + 1}</div>
                          <span>Test Case {index + 1}</span>
                          <Button variant="ghost" size="sm" className="copy-btn">
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                        
                        <div className="testcase-data">
                          <div className="input-section">
                            <div className="data-label">Input</div>
                            <pre className="data-content input">{testCase.input || '(empty)'}</pre>
                          </div>
                          
                          <div className="output-section">
                            <div className="data-label">Expected Output</div>
                            <pre className="data-content output">{testCase.output || '(empty)'}</pre>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="hints" className="tab-content">
                <div className="hints-content">
                  <div className="section-header">
                    <h3>💡 Problem Hints</h3>
                    <p>Strategic guidance to help you solve this problem</p>
                  </div>
                  
                  {currentQ?.hints && currentQ.hints.length > 0 ? (
                    <div className="space-y-3">
                      {currentQ.hints.map((hint: string, index: number) => (
                        <div key={index} className="hint-card bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                          <div className="flex items-start gap-3">
                            <Lightbulb className="w-5 h-5 text-blue-600 mt-0.5" />
                            <div className="flex-1">
                              <div className="font-medium text-blue-800 mb-1">Hint {index + 1}</div>
                              <p className="text-blue-700 whitespace-pre-wrap">{hint}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="hint-cards">
                      <div className="hint-card approach bg-green-50 border-l-4 border-green-500 p-4 rounded">
                        <div className="hint-header flex items-center gap-2 mb-2">
                          <Zap className="w-4 h-4 text-green-600" />
                          <span className="font-medium text-green-800">Approach</span>
                        </div>
                        <p className="text-green-700">Break down the problem into smaller steps and identify the core algorithm needed.</p>
                      </div>
                      
                      <div className="hint-card complexity bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded mt-3">
                        <div className="hint-header flex items-center gap-2 mb-2">
                          <Cpu className="w-4 h-4 text-yellow-600" />
                          <span className="font-medium text-yellow-800">Complexity</span>
                        </div>
                        <p className="text-yellow-700">Consider time and space complexity. Aim for the most efficient solution.</p>
                      </div>
                      
                      <div className="hint-card testing bg-purple-50 border-l-4 border-purple-500 p-4 rounded mt-3">
                        <div className="hint-header flex items-center gap-2 mb-2">
                          <Bug className="w-4 h-4 text-purple-600" />
                          <span className="font-medium text-purple-800">Testing</span>
                        </div>
                        <p className="text-purple-700">Test with edge cases, empty inputs, and boundary conditions.</p>
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Resizer */}
          <div className="panel-resizer" />

          {/* Code Editor Panel */}
          <div className="editor-panel" style={{ width: `${100 - leftPanelWidth}%` }}>
            <div className="editor-header">
              <div className="editor-controls">
                <Select
                  value={selectedLanguage[currentQuestion] || ''}
                  onValueChange={(value) => setSelectedLanguage(prev => ({ ...prev, [currentQuestion]: value }))}
                  disabled={isCurrentQuestionSubmitted}
                >
                  <SelectTrigger className="language-selector">
                    <SelectValue placeholder="Select Language" />
                  </SelectTrigger>
                  <SelectContent>
                    {currentQ?.allowedLanguages?.map((lang: string) => (
                      <SelectItem key={lang} value={lang}>
                        {lang.charAt(0).toUpperCase() + lang.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <div className="editor-stats">
                  <Badge variant="outline" className="runs-badge">
                    Runs: {testRunCount[currentQuestion] || 0}/25
                  </Badge>
                  {code[currentQuestion]?.trim() && (
                    <Badge variant="outline" className="lines-badge">
                      {code[currentQuestion].split('\n').length} lines
                    </Badge>
                  )}
                </div>
              </div>

              <div className="action-buttons">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDryRun}
                  disabled={isRunning || isCurrentQuestionSubmitted}
                  className="action-btn dry-run"
                >
                  <Play className="w-4 h-4" />
                  Dry Run
                  <Badge variant="secondary" className="unlimited-badge">∞</Badge>
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleTestRun}
                  disabled={isRunning || (testRunCount[currentQuestion] || 0) >= 25 || isCurrentQuestionSubmitted}
                  className="action-btn test-run"
                >
                  <Terminal className="w-4 h-4" />
                  Test Run
                  <Badge variant="secondary" className="count-badge">
                    {25 - (testRunCount[currentQuestion] || 0)}
                  </Badge>
                </Button>
                
                {isCurrentQuestionSubmitted ? (
                  <Button size="sm" disabled className="action-btn submitted">
                    <CheckCircle className="w-4 h-4" />
                    Submitted
                  </Button>
                ) : (
                  <>
                    <Button
                      size="sm"
                      onClick={handleSubmitSolution}
                      disabled={isSubmitting || !code[currentQuestion]?.trim()}
                      className="action-btn submit"
                    >
                      <Send className="w-4 h-4" />
                      {isSubmitting ? 'Submitting...' : 'Submit'}
                    </Button>
                    
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={handleManualSubmit}
                      disabled={isSubmitting}
                      className="action-btn final-submit"
                    >
                      Submit Test
                    </Button>
                  </>
                )}
              </div>
            </div>

            <div className="editor-container">
              {isCurrentQuestionSubmitted && (
                <div className="submission-overlay">
                  <div className="overlay-content">
                    <CheckCircle className="w-8 h-8" />
                    <div className="overlay-text">
                      <div className="overlay-title">Solution Submitted</div>
                      <div className="overlay-subtitle">This question cannot be edited</div>
                    </div>
                  </div>
                </div>
              )}
              
              <Textarea
                ref={codeEditorRef}
                value={code[currentQuestion] || ''}
                onChange={(e) => !isCurrentQuestionSubmitted && setCode(prev => ({ ...prev, [currentQuestion]: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === 'Tab') {
                    e.preventDefault();
                    if (!isCurrentQuestionSubmitted) {
                      const textarea = e.target as HTMLTextAreaElement;
                      const start = textarea.selectionStart;
                      const end = textarea.selectionEnd;
                      const value = textarea.value;
                      const newValue = value.substring(0, start) + '    ' + value.substring(end);
                      setCode(prev => ({ ...prev, [currentQuestion]: newValue }));
                      // Set cursor position after the inserted tab
                      requestAnimationFrame(() => {
                        textarea.selectionStart = textarea.selectionEnd = start + 4;
                        textarea.focus();
                      });
                    }
                  }
                }}
                disabled={isCurrentQuestionSubmitted}
                placeholder={isCurrentQuestionSubmitted ? "Solution submitted - editing disabled" : "// Write your code here..."}
                className="code-editor"
              />
            </div>

            {/* Enhanced Results Panel */}
            <div className="results-panel">
              <Tabs defaultValue="output" className="results-tabs">
                <TabsList className="results-tabs-header">
                  <TabsTrigger value="output">Custom Output</TabsTrigger>
                  <TabsTrigger value="results">Test Results</TabsTrigger>
                </TabsList>
                
                <TabsContent value="output" className="results-content">
                  <Textarea
                    placeholder="Enter custom input here..."
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    disabled={isCurrentQuestionSubmitted}
                    className="custom-input"
                    rows={3}
                  />
                  
                  {currentCustomResult && (
                    <div className={`output-result ${currentCustomResult.success ? 'success' : 'error'}`}>
                      <div className="result-header">
                        {currentCustomResult.success ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-500" />
                        )}
                        <span>{currentCustomResult.success ? 'Output' : 'Error'}</span>
                      </div>
                      <pre className="result-content">
                        {currentCustomResult.success 
                          ? (currentCustomResult.output || '(No output)')
                          : currentCustomResult.error
                        }
                      </pre>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="results" className="results-content">
                  {currentTestResult ? (
                    <div className="test-results">
                      <div className={`results-summary ${currentTestResult.success ? 'success' : 'failed'}`}>
                        <div className="summary-left">
                          {currentTestResult.success ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : (
                            <XCircle className="w-5 h-5" />
                          )}
                          <span className="summary-text">
                            {currentTestResult.success ? 'All Tests Passed!' : 'Some Tests Failed'}
                          </span>
                        </div>
                        <Badge variant={currentTestResult.success ? "default" : "destructive"}>
                          {currentTestResult.summary?.passed || 0}/{currentTestResult.summary?.total || 0} Passed
                        </Badge>
                      </div>
                      
                      {currentTestResult.results && (
                        <div className="detailed-results">
                          {currentTestResult.results.map((result: any, index: number) => (
                            <div key={index} className={`test-case-result ${result.passed ? 'passed' : 'failed'}`}>
                              <div className="test-case-header">
                                <div className="test-case-info">
                                  {result.passed ? (
                                    <CheckCircle className="w-4 h-4" />
                                  ) : (
                                    <XCircle className="w-4 h-4" />
                                  )}
                                  <span>Test Case {index + 1}</span>
                                </div>
                                <Badge variant={result.passed ? "default" : "destructive"}>
                                  {result.passed ? 'PASS' : 'FAIL'}
                                </Badge>
                              </div>
                              
                              <div className="test-case-details">
                                <div className="test-data">
                                  <div className="data-section">
                                    <div className="data-label">Input:</div>
                                    <pre className="data-value">{result.input || '(empty)'}</pre>
                                  </div>
                                  
                                  <div className="data-section">
                                    <div className="data-label">Expected:</div>
                                    <pre className="data-value expected">{result.expectedOutput || '(empty)'}</pre>
                                  </div>
                                  
                                  <div className="data-section">
                                    <div className="data-label">Your Output:</div>
                                    <pre className={`data-value ${result.passed ? 'correct' : 'incorrect'}`}>
                                      {result.actualOutput || '(no output)'}
                                    </pre>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="no-results">
                      <Terminal className="w-12 h-12" />
                      <div className="no-results-text">
                        <div className="no-results-title">No Test Results Yet</div>
                        <div className="no-results-subtitle">
                          Click "Test Run" to see how your solution performs
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>

      {/* Supervisor Passcode Dialog */}
      <Dialog open={showPasscodeDialog} onOpenChange={() => timeLeft > 0 && setShowPasscodeDialog(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>🔐 Supervisor Passcode Required</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              {timeLeft === 0 
                ? "⏰ Test time has ended. Enter supervisor passcode to submit."
                : "🚀 To submit the test early, enter the supervisor passcode."}
            </p>
            <div>
              <Label htmlFor="passcode">Supervisor Passcode</Label>
              <Input
                id="passcode"
                type="password"
                placeholder="Enter 6-digit passcode"
                value={supervisorPasscode}
                onChange={(e) => setSupervisorPasscode(e.target.value)}
                maxLength={6}
                className="mt-1"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    validateSupervisorPasscode();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter>
            {timeLeft > 0 && (
              <Button variant="outline" onClick={() => setShowPasscodeDialog(false)}>
                Cancel
              </Button>
            )}
            <Button 
              onClick={validateSupervisorPasscode}
              disabled={isValidatingPasscode || !supervisorPasscode.trim()}
            >
              {isValidatingPasscode ? 'Validating...' : '🚀 Submit Test'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CodingTestPlatform;