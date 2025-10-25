import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import './ModernCodingPlatform.css';
import { 
  Play, Send, Clock, Code, FileText, Terminal, Settings, CheckCircle, XCircle, 
  AlertCircle, Maximize2, Minimize2, Bug, Zap, Edit, Trophy, Target, Cpu,
  Monitor, Moon, Sun, Copy, Download, Share2, RotateCcw, Save, Lightbulb,
  Wrench, Search, BookOpen
} from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { API_BASE_URL } from '@/config/api';

interface ModernCodingPlatformProps {
  questions: any[];
  testDuration: number;
  onSubmit: (answers: any) => void;
  testName: string;
}

const ModernCodingPlatform: React.FC<ModernCodingPlatformProps> = ({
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
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [leftPanelWidth, setLeftPanelWidth] = useState(45);
  const [isResizing, setIsResizing] = useState(false);
  const [submittedQuestions, setSubmittedQuestions] = useState<Set<number>>(new Set());
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [aiAssistantResult, setAiAssistantResult] = useState<any>(null);
  const [aiAssistantLoading, setAiAssistantLoading] = useState(false);
  const [performance, setPerformance] = useState({ cpu: 0, memory: 0 });
  
  const codeEditorRef = useRef<HTMLTextAreaElement>(null);

  // Enhanced timer with visual warnings
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleAutoSubmit();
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
      const response = await fetch(`${API_BASE_URL}/api/coding/dry-run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: questions[currentQuestion].id,
          code: code[currentQuestion],
          language: selectedLanguage[currentQuestion]
        })
      });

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
      const response = await fetch(`${API_BASE_URL}/api/coding/submit-solution`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: questions[currentQuestion].id,
          code: code[currentQuestion],
          language: selectedLanguage[currentQuestion]
        })
      });

      const result = await response.json();
      
      setTestResults(prev => ({ ...prev, [currentQuestion]: result }));
      setSubmittedQuestions(prev => new Set([...prev, currentQuestion]));
      
      const currentQ = questions[currentQuestion];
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
      
      const answers = {
        [currentQuestion]: {
          code: code[currentQuestion],
          language: selectedLanguage[currentQuestion],
          result: result,
          codingResult: {
            testCasesPassed: result.summary?.passed || 0,
            totalTestCases: result.summary?.total || 0,
            score: earnedMarks,
            maxScore: maxMarks,
            percentage: percentage,
            grade: grade
          }
        }
      };
      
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

  const handleAutoSubmit = async () => {
    const allAnswers: Record<number, any> = {};
    questions.forEach((_, index) => {
      if (code[index]) {
        allAnswers[index] = {
          code: code[index],
          language: selectedLanguage[index]
        };
      }
    });
    await onSubmit(allAnswers);
  };

  // AI Assistant Functions
  const handleAIAssistant = async (feature: 'explain' | 'debug' | 'optimize' | 'complete') => {
    if (!code[currentQuestion]?.trim()) {
      toast({
        title: "⚠️ No Code Found",
        description: "Please write some code before using AI Assistant",
        variant: "destructive",
      });
      return;
    }

    setAiAssistantLoading(true);
    setAiAssistantResult(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/ai-assistant/${feature}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code[currentQuestion],
          language: selectedLanguage[currentQuestion] || 'javascript',
          context: `Problem: ${currentQ?.title || 'Coding Problem'}`
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setAiAssistantResult({
          feature,
          content: result.explanation || result.analysis || result.optimization || result.completion,
          fallback: result.fallback
        });
        
        const featureNames = {
          explain: 'Code Explanation',
          debug: 'Debug Analysis', 
          optimize: 'Code Optimization',
          complete: 'Code Completion'
        };
        
        toast({
          title: `✨ ${featureNames[feature]} Ready`,
          description: result.fallback ? 'Using fallback analysis' : 'AI analysis complete',
        });
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('AI Assistant error:', error);
      toast({
        title: "🔥 AI Assistant Error",
        description: "Failed to analyze code - please try again",
        variant: "destructive",
      });
    } finally {
      setAiAssistantLoading(false);
    }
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
              <Code className="w-6 h-6" />
            </div>
            <div className="platform-info">
              <h1 className="platform-title">AccessCore Pro</h1>
              <p className="platform-subtitle">{testName}</p>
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
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                        <Code className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm font-medium text-blue-600">AccessCore Pro</span>
                    </div>
                    <h2 className="problem-title">
                      {currentQ?.title || `Problem ${currentQuestion + 1}`}
                    </h2>
                    <div className="problem-meta">
                      <Badge variant="default" className="points-badge">
                        {currentQ?.marks || 10} points
                      </Badge>
                      <Badge variant="outline" className="difficulty-badge">
                        {currentQ?.difficulty || 'Medium'}
                      </Badge>
                      <Badge variant="secondary" className="test-cases-badge">
                        5 Test Cases
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="problem-statement">
                    <div className="statement-content">
                      {currentQ?.problemStatement?.split('\n').map((line, index) => {
                        if (line.trim() === '') return <br key={index} />;
                        if (line.startsWith('Example')) {
                          return <div key={index} className="example-header">{line}</div>;
                        }
                        if (line.startsWith('Input:') || line.startsWith('Output:')) {
                          return <div key={index} className="io-line">{line}</div>;
                        }
                        if (line.startsWith('Explanation:')) {
                          return <div key={index} className="explanation-line">{line}</div>;
                        }
                        if (line.startsWith('Description:')) {
                          return <div key={index} className="description-header">{line}</div>;
                        }
                        return <div key={index} className="statement-line">{line}</div>;
                      })}
                    </div>
                  </div>

                  {currentQ?.constraints && (
                    <div className="constraints-section">
                      <div className="section-header">
                        <AlertCircle className="w-5 h-5" />
                        <h4>Constraints</h4>
                      </div>
                      <div className="constraints-content">
                        <div className="constraints-list">
                          {currentQ.constraints.split('\n').map((constraint, index) => {
                            if (constraint.trim() === '') return null;
                            return (
                              <div key={index} className="constraint-item">
                                <span className="constraint-bullet">•</span>
                                <span className="constraint-text">{constraint.trim()}</span>
                              </div>
                            );
                          })}
                        </div>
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
                    <h3>Smart Hints & Strategies</h3>
                    <p>AI-generated hints to guide your solution approach</p>
                  </div>
                  
                  {currentQ?.hints && currentQ.hints.length > 0 ? (
                    <div className="hint-cards">
                      {currentQ.hints.map((hint: string, index: number) => {
                        const hintIcons = [Lightbulb, Zap, Cpu, Bug, Target];
                        const HintIcon = hintIcons[index % hintIcons.length];
                        const hintTypes = ['Approach', 'Algorithm', 'Implementation', 'Edge Cases', 'Optimization'];
                        const hintType = hintTypes[index % hintTypes.length];
                        
                        return (
                          <div key={index} className={`hint-card hint-${index + 1}`}>
                            <div className="hint-header">
                              <HintIcon className="w-4 h-4" />
                              <span>Hint {index + 1}: {hintType}</span>
                            </div>
                            <p>{hint.replace(/💡\s*/, '').replace(/^(Approach|Algorithm|Implementation|Edge Case|Optimization)\s*:\s*/i, '')}</p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="hint-cards">
                      <div className="hint-card approach">
                        <div className="hint-header">
                          <Lightbulb className="w-4 h-4" />
                          <span>Approach</span>
                        </div>
                        <p>Break down the problem into smaller steps and identify the core algorithm needed.</p>
                      </div>
                      
                      <div className="hint-card complexity">
                        <div className="hint-header">
                          <Cpu className="w-4 h-4" />
                          <span>Complexity</span>
                        </div>
                        <p>Consider time and space complexity. Aim for the most efficient solution.</p>
                      </div>
                      
                      <div className="hint-card testing">
                        <div className="hint-header">
                          <Bug className="w-4 h-4" />
                          <span>Testing</span>
                        </div>
                        <p>Test with edge cases, empty inputs, and boundary conditions.</p>
                      </div>
                    </div>
                  )}
                  
                  {currentQ?.explanation && (
                    <div className="explanation-section">
                      <div className="section-header">
                        <h4>Solution Approach</h4>
                        <p>Detailed explanation of the recommended solution strategy</p>
                      </div>
                      <div className="explanation-content">
                        {currentQ.explanation.split('\n').map((line: string, index: number) => {
                          if (line.trim() === '') return <br key={index} />;
                          if (line.includes('🚀') || line.includes('SOLUTION APPROACH')) {
                            return <div key={index} className="explanation-header">{line}</div>;
                          }
                          if (line.includes('🔍') || line.includes('Analysis')) {
                            return <div key={index} className="analysis-line">{line}</div>;
                          }
                          if (line.includes('📝') || line.includes('Steps')) {
                            return <div key={index} className="algorithm-header">{line}</div>;
                          }
                          if (line.match(/^\d+\./)) {
                            return <div key={index} className="algorithm-step">{line}</div>;
                          }
                          if (line.includes('⚡') || line.includes('Time')) {
                            return <div key={index} className="complexity-line time">{line}</div>;
                          }
                          if (line.includes('💾') || line.includes('Space')) {
                            return <div key={index} className="complexity-line space">{line}</div>;
                          }
                          return <div key={index} className="explanation-line">{line}</div>;
                        })}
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
                <div className="primary-actions">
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
                    <Button
                      size="sm"
                      onClick={handleSubmitSolution}
                      disabled={isSubmitting || !code[currentQuestion]?.trim()}
                      className="action-btn submit"
                    >
                      <Send className="w-4 h-4" />
                      {isSubmitting ? 'Submitting...' : 'Submit'}
                    </Button>
                  )}
                </div>
                
                <div className="ai-assistant-actions">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAIAssistant('explain')}
                    disabled={aiAssistantLoading || !code[currentQuestion]?.trim()}
                    className="ai-btn explain"
                    title="Explain Code"
                  >
                    <BookOpen className="w-4 h-4" />
                    Explain
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAIAssistant('debug')}
                    disabled={aiAssistantLoading || !code[currentQuestion]?.trim()}
                    className="ai-btn debug"
                    title="Debug Code"
                  >
                    <Bug className="w-4 h-4" />
                    Debug
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAIAssistant('optimize')}
                    disabled={aiAssistantLoading || !code[currentQuestion]?.trim()}
                    className="ai-btn optimize"
                    title="Optimize Code"
                  >
                    <Zap className="w-4 h-4" />
                    Optimize
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAIAssistant('complete')}
                    disabled={aiAssistantLoading || !code[currentQuestion]?.trim()}
                    className="ai-btn complete"
                    title="Complete Code"
                  >
                    <Wrench className="w-4 h-4" />
                    Complete
                  </Button>
                </div>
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
                  if (e.key === 'Tab' && !isCurrentQuestionSubmitted) {
                    e.preventDefault();
                    const textarea = e.target as HTMLTextAreaElement;
                    const start = textarea.selectionStart;
                    const end = textarea.selectionEnd;
                    const value = textarea.value;
                    const newValue = value.substring(0, start) + '    ' + value.substring(end);
                    setCode(prev => ({ ...prev, [currentQuestion]: newValue }));
                    // Set cursor position after the inserted tab
                    setTimeout(() => {
                      textarea.selectionStart = textarea.selectionEnd = start + 4;
                    }, 0);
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
                  <TabsTrigger value="ai-assistant">AI Assistant</TabsTrigger>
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
                
                <TabsContent value="ai-assistant" className="results-content">
                  <div className="ai-assistant-panel">
                    {aiAssistantLoading ? (
                      <div className="ai-loading">
                        <div className="loading-spinner">
                          <div className="spinner"></div>
                        </div>
                        <div className="loading-text">
                          <div className="loading-title">AI Assistant Analyzing...</div>
                          <div className="loading-subtitle">Please wait while we analyze your code</div>
                        </div>
                      </div>
                    ) : aiAssistantResult ? (
                      <div className="ai-result">
                        <div className="ai-result-header">
                          <div className="result-title">
                            {aiAssistantResult.feature === 'explain' && <><BookOpen className="w-5 h-5" /> Code Explanation</>}
                            {aiAssistantResult.feature === 'debug' && <><Bug className="w-5 h-5" /> Debug Analysis</>}
                            {aiAssistantResult.feature === 'optimize' && <><Zap className="w-5 h-5" /> Code Optimization</>}
                            {aiAssistantResult.feature === 'complete' && <><Wrench className="w-5 h-5" /> Code Completion</>}
                          </div>
                          {aiAssistantResult.fallback && (
                            <Badge variant="outline" className="fallback-badge">
                              Offline Mode
                            </Badge>
                          )}
                        </div>
                        
                        <div className="ai-result-content">
                          <div className="markdown-content">
                            {aiAssistantResult.content.split('\n').map((line: string, index: number) => {
                              if (line.startsWith('## ')) {
                                return <h3 key={index} className="section-header">{line.substring(3)}</h3>;
                              }
                              if (line.startsWith('**') && line.endsWith('**')) {
                                return <h4 key={index} className="subsection-header">{line.slice(2, -2)}</h4>;
                              }
                              if (line.startsWith('• ')) {
                                return <div key={index} className="bullet-point">{line}</div>;
                              }
                              if (line.trim() === '') {
                                return <br key={index} />;
                              }
                              return <p key={index} className="content-line">{line}</p>;
                            })}
                          </div>
                        </div>
                        
                        <div className="ai-result-actions">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigator.clipboard.writeText(aiAssistantResult.content)}
                            className="copy-result-btn"
                          >
                            <Copy className="w-4 h-4" />
                            Copy Result
                          </Button>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setAiAssistantResult(null)}
                            className="clear-result-btn"
                          >
                            <RotateCcw className="w-4 h-4" />
                            Clear
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="ai-assistant-welcome">
                        <div className="welcome-icon">
                          <Lightbulb className="w-12 h-12" />
                        </div>
                        <div className="welcome-content">
                          <div className="welcome-title">AI Code Assistant</div>
                          <div className="welcome-subtitle">
                            Get intelligent help with your code using our AI-powered features
                          </div>
                          
                          <div className="feature-grid">
                            <div className="feature-card" onClick={() => handleAIAssistant('explain')}>
                              <BookOpen className="w-6 h-6" />
                              <div className="feature-info">
                                <div className="feature-name">Explain</div>
                                <div className="feature-desc">Understand your code</div>
                              </div>
                            </div>
                            
                            <div className="feature-card" onClick={() => handleAIAssistant('debug')}>
                              <Bug className="w-6 h-6" />
                              <div className="feature-info">
                                <div className="feature-name">Debug</div>
                                <div className="feature-desc">Find and fix issues</div>
                              </div>
                            </div>
                            
                            <div className="feature-card" onClick={() => handleAIAssistant('optimize')}>
                              <Zap className="w-6 h-6" />
                              <div className="feature-info">
                                <div className="feature-name">Optimize</div>
                                <div className="feature-desc">Improve performance</div>
                              </div>
                            </div>
                            
                            <div className="feature-card" onClick={() => handleAIAssistant('complete')}>
                              <Wrench className="w-6 h-6" />
                              <div className="feature-info">
                                <div className="feature-name">Complete</div>
                                <div className="feature-desc">Finish your code</div>
                              </div>
                            </div>
                          </div>
                          
                          <div className="usage-note">
                            💡 Write some code first, then click any AI feature above
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModernCodingPlatform;