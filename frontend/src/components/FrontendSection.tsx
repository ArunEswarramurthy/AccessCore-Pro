import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Eye, Send, Play, RotateCcw } from 'lucide-react';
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

interface FrontendSectionProps {
  sectionId: number;
  isStudent?: boolean;
  studentId?: string;
  testSessionId?: number;
  onSubmit?: (data: any) => void;
}

const FrontendSection: React.FC<FrontendSectionProps> = ({
  sectionId,
  isStudent = false,
  studentId,
  testSessionId,
  onSubmit
}) => {
  const [questions, setQuestions] = useState<FrontendQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [htmlCode, setHtmlCode] = useState('');
  const [cssCode, setCssCode] = useState('');
  const [jsCode, setJsCode] = useState('');
  const [previewHtml, setPreviewHtml] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingQuestions, setFetchingQuestions] = useState(true);
  const [activeTab, setActiveTab] = useState('html');

  // Admin form states
  const [problemStatement, setProblemStatement] = useState('');
  const [requirements, setRequirements] = useState('');
  const [marks, setMarks] = useState(10);
  const [starterHtml, setStarterHtml] = useState(`<!DOCTYPE html>
<html>
<head>
    <title>Your Project</title>
</head>
<body>
    <h1>Start coding here...</h1>
</body>
</html>`);
  const [starterCss, setStarterCss] = useState(`/* Add your CSS styles here */
body {
    font-family: Arial, sans-serif;
    margin: 0;
    padding: 20px;
}`);
  const [starterJs, setStarterJs] = useState(`// Add your JavaScript code here
console.log("Hello World!");`);

  useEffect(() => {
    if (isStudent) {
      fetchQuestions();
    }
  }, [sectionId, isStudent]);

  useEffect(() => {
    if (questions.length > 0 && currentQuestion < questions.length) {
      const question = questions[currentQuestion];
      setHtmlCode(question.starterHtml);
      setCssCode(question.starterCss);
      setJsCode(question.starterJs);
    }
  }, [questions, currentQuestion]);

  const fetchQuestions = async () => {
    setFetchingQuestions(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/frontend/questions/${sectionId}`);
      if (response.data.success) {
        setQuestions(response.data.questions);
      }
    } catch (error) {
      console.error('Error fetching frontend questions:', error);
    } finally {
      setFetchingQuestions(false);
    }
  };

  const generatePreview = async () => {
    try {
      const response = await axios.post('http://localhost:5000/api/frontend/preview', {
        htmlCode: htmlCode || '',
        cssCode: cssCode || '',
        jsCode: jsCode || ''
      });
      if (response.data.success) {
        setPreviewHtml(response.data.previewHtml);
      }
    } catch (error) {
      console.error('Error generating preview:', error);
    }
  };

  const resetCode = () => {
    if (questions.length > 0) {
      const question = questions[currentQuestion];
      setHtmlCode(question.starterHtml);
      setCssCode(question.starterCss);
      setJsCode(question.starterJs);
    }
  };

  const handleSubmitCode = async () => {
    if (!isStudent || questions.length === 0) return;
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

      if (response.data.success && onSubmit) {
        onSubmit({
          questionId: questions[currentQuestion].id,
          htmlCode,
          cssCode,
          jsCode
        });
      }
    } catch (error) {
      console.error('Error submitting code:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateQuestion = async () => {
    if (!problemStatement.trim()) {
      alert('Please enter a problem statement');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('sectionId', sectionId.toString());
      formData.append('problemStatement', problemStatement);
      formData.append('requirements', requirements || '');
      formData.append('starterHtml', starterHtml);
      formData.append('starterCss', starterCss);
      formData.append('starterJs', starterJs);
      formData.append('marks', marks.toString());

      const response = await axios.post('http://localhost:5000/api/frontend/create-question', formData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      if (response.data.success) {
        setProblemStatement('');
        setRequirements('');
        setMarks(10);
        alert('Frontend question created successfully!');
      }
    } catch (error: any) {
      console.error('Error creating question:', error);
      const errorMessage = error.response?.data?.message || 'Failed to create question';
      if (error.response?.data?.error === 'SECTION_NOT_FOUND') {
        alert('Please save the test section first before adding frontend questions.');
      } else {
        alert('Error: ' + errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  if (isStudent) {
    if (fetchingQuestions) {
      return (
        <Card>
          <CardContent className="p-6 text-center">
            <div className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-600">Loading frontend questions...</p>
            </div>
          </CardContent>
        </Card>
      );
    }
    
    if (questions.length === 0) {
      return (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-gray-500">No frontend questions available for this section.</p>
            <Button onClick={fetchQuestions} variant="outline" className="mt-3">
              Retry Loading
            </Button>
          </CardContent>
        </Card>
      );
    }

    const question = questions[currentQuestion];

    return (
      <div className="space-y-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Question {currentQuestion + 1} of {questions.length}</CardTitle>
              <Badge variant="outline">{question.marks} Points</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Problem Statement</h4>
                <p className="whitespace-pre-wrap">{question.problemStatement}</p>
              </div>
              
              {question.requirements && (
                <div className="bg-amber-50 p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">Requirements</h4>
                  <p className="whitespace-pre-wrap">{question.requirements}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Code Editor</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="html">HTML</TabsTrigger>
                  <TabsTrigger value="css">CSS</TabsTrigger>
                  <TabsTrigger value="js">JavaScript</TabsTrigger>
                </TabsList>
                
                <TabsContent value="html">
                  <Textarea
                    value={htmlCode}
                    onChange={(e) => setHtmlCode(e.target.value)}
                    className="min-h-[300px] font-mono text-sm"
                  />
                </TabsContent>
                
                <TabsContent value="css">
                  <Textarea
                    value={cssCode}
                    onChange={(e) => setCssCode(e.target.value)}
                    className="min-h-[300px] font-mono text-sm"
                  />
                </TabsContent>
                
                <TabsContent value="js">
                  <Textarea
                    value={jsCode}
                    onChange={(e) => setJsCode(e.target.value)}
                    className="min-h-[300px] font-mono text-sm"
                  />
                </TabsContent>
              </Tabs>
              
              <div className="mt-4 flex gap-2">
                <Button onClick={generatePreview} variant="outline">
                  <Play className="w-4 h-4 mr-2" />
                  Preview
                </Button>
                <Button onClick={resetCode} variant="outline">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
                <Button onClick={handleSubmitCode} disabled={loading} className="ml-auto">
                  <Send className="w-4 h-4 mr-2" />
                  {loading ? 'Submitting...' : 'Submit'}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Live Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden bg-white">
                {previewHtml ? (
                  <iframe
                    srcDoc={previewHtml}
                    className="w-full h-[400px] border-0"
                    title="Preview"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-[400px] text-gray-400">
                    <Eye className="w-12 h-12 mb-2" />
                    <p>Click Preview to see your code</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Admin view
  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Frontend Question</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Problem Statement</Label>
          <Textarea
            value={problemStatement}
            onChange={(e) => setProblemStatement(e.target.value)}
            placeholder="Describe the task..."
          />
        </div>

        <div>
          <Label>Requirements</Label>
          <Textarea
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="List requirements..."
          />
        </div>

        <div>
          <Label>Marks</Label>
          <Input
            type="number"
            value={marks}
            onChange={(e) => setMarks(parseInt(e.target.value) || 10)}
            className="w-24"
          />
        </div>

        <Tabs defaultValue="html">
          <TabsList>
            <TabsTrigger value="html">HTML</TabsTrigger>
            <TabsTrigger value="css">CSS</TabsTrigger>
            <TabsTrigger value="js">JavaScript</TabsTrigger>
          </TabsList>
          
          <TabsContent value="html">
            <Textarea
              value={starterHtml}
              onChange={(e) => setStarterHtml(e.target.value)}
              className="min-h-[200px] font-mono"
            />
          </TabsContent>
          
          <TabsContent value="css">
            <Textarea
              value={starterCss}
              onChange={(e) => setStarterCss(e.target.value)}
              className="min-h-[200px] font-mono"
            />
          </TabsContent>
          
          <TabsContent value="js">
            <Textarea
              value={starterJs}
              onChange={(e) => setStarterJs(e.target.value)}
              className="min-h-[200px] font-mono"
            />
          </TabsContent>
        </Tabs>

        <Button onClick={handleCreateQuestion} disabled={loading} className="w-full">
          {loading ? 'Creating...' : 'Create Question'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default FrontendSection;