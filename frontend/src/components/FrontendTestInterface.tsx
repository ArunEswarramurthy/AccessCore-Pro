import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Eye, Code, Save, Send, Clock } from 'lucide-react';
import axios from 'axios';

interface FrontendQuestion {
  id: number;
  problemStatement: string;
  referenceImage?: string;
  requirements?: string;
  starterHtml: string;
  starterCss: string;
  starterJs: string;
  marks: number;
}

interface FrontendTestInterfaceProps {
  sectionId: number;
  studentId: string;
  testSessionId?: number;
  onSubmit?: (data: any) => void;
  timeRemaining?: number;
}

const FrontendTestInterface: React.FC<FrontendTestInterfaceProps> = ({
  sectionId,
  studentId,
  testSessionId,
  onSubmit,
  timeRemaining
}) => {
  const [questions, setQuestions] = useState<FrontendQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [htmlCode, setHtmlCode] = useState('');
  const [cssCode, setCssCode] = useState('');
  const [jsCode, setJsCode] = useState('');
  const [previewHtml, setPreviewHtml] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, [sectionId]);

  useEffect(() => {
    if (questions.length > 0 && currentQuestion < questions.length) {
      const question = questions[currentQuestion];
      setHtmlCode(question.starterHtml);
      setCssCode(question.starterCss);
      setJsCode(question.starterJs);
    }
  }, [questions, currentQuestion]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      generatePreview();
    }, 500);

    return () => clearTimeout(debounceTimer);
  }, [htmlCode, cssCode, jsCode]);

  // Auto-save every 30 seconds
  useEffect(() => {
    const autoSaveInterval = setInterval(() => {
      if (htmlCode || cssCode || jsCode) {
        autoSaveCode();
      }
    }, 30000);

    return () => clearInterval(autoSaveInterval);
  }, [htmlCode, cssCode, jsCode]);

  const fetchQuestions = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/frontend/questions/${sectionId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
      if (response.data.success) {
        setQuestions(response.data.questions);
      }
    } catch (error) {
      console.error('Error fetching frontend questions:', error);
    }
  };

  const generatePreview = async () => {
    try {
      const response = await axios.post('http://localhost:5000/api/frontend/preview', {
        htmlCode,
        cssCode,
        jsCode
      });
      
      if (response.data.success) {
        setPreviewHtml(response.data.previewHtml);
      }
    } catch (error) {
      console.error('Error generating preview:', error);
    }
  };

  const autoSaveCode = async () => {
    if (questions.length === 0 || submitted) return;

    setAutoSaving(true);
    try {
      await axios.post('http://localhost:5000/api/frontend/submit-code', {
        studentId,
        questionId: questions[currentQuestion].id,
        testSessionId,
        htmlCode,
        cssCode,
        jsCode
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    } catch (error) {
      console.error('Auto-save error:', error);
    } finally {
      setAutoSaving(false);
    }
  };

  const handleSubmitCode = async () => {
    if (questions.length === 0) return;

    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/frontend/submit-code', {
        studentId,
        questionId: questions[currentQuestion].id,
        testSessionId,
        htmlCode,
        cssCode,
        jsCode
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      if (response.data.success) {
        setSubmitted(true);
        if (onSubmit) {
          onSubmit({
            questionId: questions[currentQuestion].id,
            htmlCode,
            cssCode,
            jsCode
          });
        }
      }
    } catch (error) {
      console.error('Error submitting code:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (questions.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-gray-500">No frontend questions available for this section.</p>
        </CardContent>
      </Card>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="space-y-4">
      {/* Question Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Frontend Development Question {currentQuestion + 1}</span>
            <div className="flex items-center gap-3">
              <Badge variant="secondary">{question.marks} marks</Badge>
              {timeRemaining !== undefined && (
                <Badge variant={timeRemaining < 300 ? "destructive" : "default"} className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatTime(timeRemaining)}
                </Badge>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Problem Statement:</h4>
              <p className="text-gray-700 whitespace-pre-wrap">{question.problemStatement}</p>
            </div>
            
            {question.requirements && (
              <div>
                <h4 className="font-medium mb-2">Requirements:</h4>
                <p className="text-gray-700 whitespace-pre-wrap">{question.requirements}</p>
              </div>
            )}
            
            {question.referenceImage && (
              <div>
                <h4 className="font-medium mb-2">Reference Design:</h4>
                <img 
                  src={`http://localhost:5000${question.referenceImage}`} 
                  alt="Reference design"
                  className="max-w-full h-auto border rounded-lg"
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Code Editor and Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Code Editor */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Code className="w-5 h-5" />
                Code Editor
              </div>
              {autoSaving && (
                <Badge variant="outline" className="text-xs">
                  Auto-saving...
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="html" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="html">HTML</TabsTrigger>
                <TabsTrigger value="css">CSS</TabsTrigger>
                <TabsTrigger value="js">JavaScript</TabsTrigger>
              </TabsList>
              
              <TabsContent value="html" className="mt-4">
                <Textarea
                  value={htmlCode}
                  onChange={(e) => setHtmlCode(e.target.value)}
                  placeholder="Write your HTML code here..."
                  className="min-h-[400px] font-mono text-sm"
                />
              </TabsContent>
              
              <TabsContent value="css" className="mt-4">
                <Textarea
                  value={cssCode}
                  onChange={(e) => setCssCode(e.target.value)}
                  placeholder="Write your CSS code here..."
                  className="min-h-[400px] font-mono text-sm"
                />
              </TabsContent>
              
              <TabsContent value="js" className="mt-4">
                <Textarea
                  value={jsCode}
                  onChange={(e) => setJsCode(e.target.value)}
                  placeholder="Write your JavaScript code here..."
                  className="min-h-[400px] font-mono text-sm"
                />
              </TabsContent>
            </Tabs>
            
            <div className="flex gap-2 mt-4">
              <Button 
                onClick={handleSubmitCode}
                disabled={loading || submitted}
                className="flex-1"
              >
                {loading ? (
                  'Submitting...'
                ) : submitted ? (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Submitted
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Submit Code
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Live Preview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Live Preview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg overflow-hidden bg-white">
              <iframe
                srcDoc={previewHtml}
                className="w-full h-[500px] border-0"
                title="Live Preview"
                sandbox="allow-scripts"
              />
            </div>
            {question.referenceImage && (
              <div className="mt-4">
                <h5 className="text-sm font-medium mb-2">Reference for comparison:</h5>
                <img 
                  src={`http://localhost:5000${question.referenceImage}`} 
                  alt="Reference design"
                  className="max-w-full h-auto border rounded-lg opacity-75"
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Navigation */}
      {questions.length > 1 && (
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
          >
            Previous Question
          </Button>
          <Button
            variant="outline"
            onClick={() => setCurrentQuestion(Math.min(questions.length - 1, currentQuestion + 1))}
            disabled={currentQuestion === questions.length - 1}
          >
            Next Question
          </Button>
        </div>
      )}

      {/* Progress Indicator */}
      <div className="text-center text-sm text-gray-500">
        Question {currentQuestion + 1} of {questions.length}
      </div>
    </div>
  );
};

export default FrontendTestInterface;