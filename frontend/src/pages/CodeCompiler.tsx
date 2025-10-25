import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { 
  Play, 
  Save, 
  Download, 
  Upload, 
  Code, 
  Terminal, 
  Sparkles, 
  Brain, 
  Lightbulb, 
  Zap,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  FileText,
  Settings,
  Maximize2,
  Copy,
  RefreshCw,
  Globe,
  Monitor
} from 'lucide-react';
import StudentLayout from '@/components/StudentLayout';
import axios from 'axios';
import { toast } from 'react-hot-toast';

interface ExecutionResult {
  success: boolean;
  output: string;
  error: string;
  executionTime: number;
}

interface SavedCode {
  id: number;
  language: string;
  title: string;
  code: string;
  created_at: string;
  updated_at: string;
}

const CodeCompiler = () => {
  const [compilerMode, setCompilerMode] = useState('code');
  const [selectedLanguage, setSelectedLanguage] = useState('java');
  const [code, setCode] = useState('');
  const [htmlCode, setHtmlCode] = useState('');
  const [cssCode, setCssCode] = useState('');
  const [jsCode, setJsCode] = useState('');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [savedCodes, setSavedCodes] = useState<SavedCode[]>([]);
  const [aiAssistance, setAiAssistance] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [codeTitle, setCodeTitle] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiModalContent, setAiModalContent] = useState('');
  const [aiModalTitle, setAiModalTitle] = useState('');

  const languages = [
    { value: 'java', label: 'Java', icon: '☕', color: 'bg-orange-500' },
    { value: 'cpp', label: 'C++', icon: '⚡', color: 'bg-blue-500' },
    { value: 'c', label: 'C', icon: '🔧', color: 'bg-gray-600' },
    { value: 'python', label: 'Python', icon: '🐍', color: 'bg-green-500' }
  ];

  const userId = localStorage.getItem('studentId') || '1';

  useEffect(() => {
    if (compilerMode === 'code') {
      loadTemplate();
      loadSavedCodes();
    } else {
      loadFrontendTemplate();
    }
  }, [selectedLanguage, compilerMode]);

  const loadTemplate = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/compiler/templates/${selectedLanguage}`);
      if (response.data.success) {
        setCode(response.data.template);
      }
    } catch (error) {
      console.error('Failed to load template:', error);
    }
  };

  const loadFrontendTemplate = () => {
    setHtmlCode(`<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Frontend Project</title>
    <style>
        /* CSS will be injected here */
    </style>
</head>
<body>
    <h1>Hello, Frontend World!</h1>
    <p>Start building your amazing web project!</p>
    
    <script>
        /* JavaScript will be injected here */
    </script>
</body>
</html>`);
    
    setCssCode(`/* Add your CSS styles here */
body {
    font-family: Arial, sans-serif;
    margin: 0;
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    min-height: 100vh;
}

h1 {
    text-align: center;
    margin-bottom: 20px;
    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}

p {
    text-align: center;
    font-size: 18px;
}`);
    
    setJsCode(`// Add your JavaScript code here
console.log('Frontend project loaded!');

// Example: Add click event to elements
document.addEventListener('DOMContentLoaded', function() {
    const heading = document.querySelector('h1');
    
    heading.addEventListener('click', function() {
        this.style.color = this.style.color === 'yellow' ? 'white' : 'yellow';
    });
});`);
  };

  const loadSavedCodes = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/compiler/saved/${userId}`);
      if (response.data.success) {
        setSavedCodes(response.data.codes);
      }
    } catch (error) {
      console.error('Failed to load saved codes:', error);
    }
  };

  const executeCode = async () => {
    if (compilerMode === 'frontend') {
      runFrontendCode();
      return;
    }

    if (!code.trim()) {
      toast.error('Please write some code first!');
      return;
    }

    setIsExecuting(true);
    setOutput('');
    setExecutionResult(null);

    try {
      const response = await axios.post('http://localhost:5000/api/compiler/execute', {
        code,
        language: selectedLanguage,
        input,
        userId
      });

      const result = response.data;
      setExecutionResult(result);
      setOutput(result.success ? result.output : result.error);

      if (result.success) {
        toast.success(`Code executed successfully in ${result.executionTime}ms`);
      } else {
        toast.error('Code execution failed');
      }
    } catch (error) {
      console.error('Execution error:', error);
      toast.error('Failed to execute code');
      setOutput('Network error: Failed to connect to compiler service');
    } finally {
      setIsExecuting(false);
    }
  };

  const runFrontendCode = () => {
    setIsExecuting(true);
    
    const combinedHTML = htmlCode
      .replace('/* CSS will be injected here */', cssCode)
      .replace('/* JavaScript will be injected here */', jsCode);
    
    const blob = new Blob([combinedHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    
    const newWindow = window.open(url, '_blank');
    if (newWindow) {
      toast.success('Frontend code executed successfully!');
    } else {
      toast.error('Please allow popups to view the result');
    }
    
    setIsExecuting(false);
    
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  };

  const saveCode = async () => {
    if (!code.trim()) {
      toast.error('No code to save!');
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/api/compiler/save', {
        userId,
        language: selectedLanguage,
        code,
        title: codeTitle || `${selectedLanguage.toUpperCase()} Code`
      });

      if (response.data.success) {
        toast.success('Code saved successfully!');
        loadSavedCodes();
        setCodeTitle('');
      }
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Failed to save code');
    }
  };

  const loadSavedCode = (savedCode: SavedCode) => {
    setCode(savedCode.code);
    setSelectedLanguage(savedCode.language);
    setCodeTitle(savedCode.title);
    toast.success('Code loaded successfully!');
  };

  const getAiAssistance = async (type: 'debug' | 'explain' | 'optimize' | 'complete') => {
    if (!code.trim()) {
      toast.error('Please write some code first!');
      return;
    }

    setIsAiLoading(true);
    setAiAssistance('');

    try {
      const response = await axios.post('http://localhost:5000/api/compiler/ai-assist', {
        code,
        language: selectedLanguage,
        type,
        error: executionResult?.error || ''
      });

      if (response.data.success) {
        const cleanedResponse = response.data.assistance
          .replace(/&quot;/g, '"')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&#39;/g, "'")
          .replace(/&nbsp;/g, ' ');
        
        setAiAssistance(cleanedResponse);
        setAiModalContent(cleanedResponse);
        setAiModalTitle(`AI ${type.charAt(0).toUpperCase() + type.slice(1)} Assistance`);
        toast.success('AI assistance generated!');
      }
    } catch (error) {
      console.error('AI assistance error:', error);
      toast.error('AI assistance failed');
      const fallbackMessage = `# ❌ AI Service Unavailable\n\nThe AI assistance service is currently unavailable. Please try again later.\n\n## Alternative Options:\n• Check your code manually for common issues\n• Use online documentation and resources\n• Try the code compiler to see error messages\n• Ask for help in programming communities`;
      setAiAssistance(fallbackMessage);
      setAiModalContent(fallbackMessage);
    } finally {
      setIsAiLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const downloadCode = () => {
    const language = languages.find(lang => lang.value === selectedLanguage);
    const extension = selectedLanguage === 'cpp' ? '.cpp' : selectedLanguage === 'python' ? '.py' : selectedLanguage === 'java' ? '.java' : '.c';
    const filename = `${codeTitle || 'code'}${extension}`;
    
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Code downloaded!');
  };

  const currentLanguage = languages.find(lang => lang.value === selectedLanguage);

  return (
    <StudentLayout>
      <div className={`space-y-6 ${isFullscreen ? 'fixed inset-0 z-50 bg-white p-6' : ''}`}>
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
              {compilerMode === 'code' ? <Code className="w-6 h-6 text-white" /> : <Globe className="w-6 h-6 text-white" />}
            </div>
            <div>
              <h1 className="text-3xl font-black bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                {compilerMode === 'code' ? 'Code Compiler' : 'Frontend Code Editor'}
              </h1>
              <p className="text-gray-600 font-medium">
                {compilerMode === 'code' ? 'Write, run, and debug code with AI assistance' : 'Build and preview web applications'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="border-gray-300"
            >
              <Maximize2 className="w-4 h-4 mr-2" />
              {isFullscreen ? 'Exit' : 'Fullscreen'}
            </Button>
            {compilerMode === 'code' && (
              <Badge variant="secondary" className="px-3 py-1">
                <span className="mr-2">{currentLanguage?.icon}</span>
                {currentLanguage?.label}
              </Badge>
            )}
            {compilerMode === 'frontend' && (
              <Badge variant="secondary" className="px-3 py-1">
                <Globe className="w-4 h-4 mr-2" />
                HTML/CSS/JS
              </Badge>
            )}
          </div>
        </div>

        {/* Mode Selection */}
        <Card className="border-0 shadow-xl bg-gradient-to-r from-slate-50 to-blue-50">
          <CardContent className="p-6">
            <Tabs value={compilerMode} onValueChange={setCompilerMode} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="code" className="flex items-center gap-2">
                  <Code className="w-4 h-4" />
                  Code Compiler
                </TabsTrigger>
                <TabsTrigger value="frontend" className="flex items-center gap-2">
                  <Monitor className="w-4 h-4" />
                  Frontend Code
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Main Editor */}
          <div className="xl:col-span-2 space-y-6">
            {/* Language Selection & Controls */}
            <Card className="border-0 shadow-xl bg-gradient-to-r from-slate-50 to-blue-50">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5 text-indigo-600" />
                    {compilerMode === 'code' ? 'Compiler Settings' : 'Frontend Settings'}
                  </CardTitle>
                  <div className="flex items-center space-x-3">
                    <Input
                      placeholder={compilerMode === 'code' ? 'Code title...' : 'Project title...'}
                      value={codeTitle}
                      onChange={(e) => setCodeTitle(e.target.value)}
                      className="w-48"
                    />
                    <Button onClick={saveCode} size="sm" className="bg-green-600 hover:bg-green-700">
                      <Save className="w-4 h-4 mr-2" />
                      Save
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {compilerMode === 'code' ? (
                      <>
                        <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                          <SelectTrigger className="w-48">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {languages.map((lang) => (
                              <SelectItem key={lang.value} value={lang.value}>
                                <div className="flex items-center space-x-2">
                                  <span>{lang.icon}</span>
                                  <span>{lang.label}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          onClick={loadTemplate}
                          variant="outline"
                          size="sm"
                        >
                          <RefreshCw className="w-4 h-4 mr-2" />
                          Reset Template
                        </Button>
                      </>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="px-3 py-1">
                          <Globe className="w-4 h-4 mr-2" />
                          Frontend Mode
                        </Badge>
                        <Button
                          onClick={loadFrontendTemplate}
                          variant="outline"
                          size="sm"
                        >
                          <RefreshCw className="w-4 h-4 mr-2" />
                          Reset Templates
                        </Button>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button onClick={downloadCode} variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                    <Button
                      onClick={executeCode}
                      disabled={isExecuting}
                      className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                    >
                      {isExecuting ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : compilerMode === 'frontend' ? (
                        <Globe className="w-4 h-4 mr-2" />
                      ) : (
                        <Play className="w-4 h-4 mr-2" />
                      )}
                      {isExecuting ? 'Running...' : compilerMode === 'frontend' ? 'Preview Code' : 'Run Code'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Code Editors */}
            {compilerMode === 'code' ? (
              <Card className="border-0 shadow-xl">
                <CardHeader className="bg-gradient-to-r from-gray-900 to-gray-800 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Code className="w-5 h-5" />
                    Code Editor
                    <Button
                      onClick={() => copyToClipboard(code)}
                      variant="ghost"
                      size="sm"
                      className="ml-auto text-white hover:bg-white/20"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="min-h-[400px] font-mono text-sm border-0 rounded-none resize-none focus:ring-0"
                    placeholder="Write your code here..."
                  />
                </CardContent>
              </Card>
            ) : (
              /* Frontend Editor - Improved Tabbed Layout */
              <Card className="border-0 shadow-xl">
                <CardContent className="p-0">
                  <Tabs defaultValue="html" className="w-full">
                    <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-t-lg">
                      <TabsList className="grid w-full grid-cols-3 bg-transparent border-0 rounded-none h-14">
                        <TabsTrigger 
                          value="html" 
                          className="flex items-center gap-2 text-white data-[state=active]:bg-orange-600 data-[state=active]:text-white border-0 rounded-none h-full"
                        >
                          <FileText className="w-4 h-4" />
                          HTML
                          <Badge variant="secondary" className="ml-2 bg-orange-100 text-orange-800 text-xs">
                            Structure
                          </Badge>
                        </TabsTrigger>
                        <TabsTrigger 
                          value="css" 
                          className="flex items-center gap-2 text-white data-[state=active]:bg-blue-600 data-[state=active]:text-white border-0 rounded-none h-full"
                        >
                          <Sparkles className="w-4 h-4" />
                          CSS
                          <Badge variant="secondary" className="ml-2 bg-blue-100 text-blue-800 text-xs">
                            Styling
                          </Badge>
                        </TabsTrigger>
                        <TabsTrigger 
                          value="js" 
                          className="flex items-center gap-2 text-white data-[state=active]:bg-yellow-600 data-[state=active]:text-white border-0 rounded-none h-full"
                        >
                          <Zap className="w-4 h-4" />
                          JavaScript
                          <Badge variant="secondary" className="ml-2 bg-yellow-100 text-yellow-800 text-xs">
                            Logic
                          </Badge>
                        </TabsTrigger>
                      </TabsList>
                    </div>
                    
                    <TabsContent value="html" className="m-0 border-0">
                      <div className="bg-gradient-to-r from-orange-600 to-red-600 text-white px-6 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div>
                            <h3 className="font-semibold">HTML Editor</h3>
                            <p className="text-xs text-orange-100">Structure your web page</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="bg-white/20 text-white border-0">
                            Lines: {htmlCode.split('\n').length}
                          </Badge>
                          <Button
                            onClick={() => copyToClipboard(htmlCode)}
                            variant="ghost"
                            size="sm"
                            className="text-white hover:bg-white/20 h-8 w-8 p-0"
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="relative">
                        <Textarea
                          value={htmlCode}
                          onChange={(e) => setHtmlCode(e.target.value)}
                          className="min-h-[400px] font-mono text-sm border-0 rounded-none resize-none focus:ring-0 bg-gray-50"
                          placeholder="<!-- Write your HTML structure here -->"
                        />
                        <div className="absolute top-2 right-2 text-xs text-gray-400 bg-white px-2 py-1 rounded">
                          HTML5
                        </div>
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="css" className="m-0 border-0">
                      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                            <Sparkles className="w-4 h-4" />
                          </div>
                          <div>
                            <h3 className="font-semibold">CSS Editor</h3>
                            <p className="text-xs text-blue-100">Style your web page</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="bg-white/20 text-white border-0">
                            Lines: {cssCode.split('\n').length}
                          </Badge>
                          <Button
                            onClick={() => copyToClipboard(cssCode)}
                            variant="ghost"
                            size="sm"
                            className="text-white hover:bg-white/20 h-8 w-8 p-0"
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="relative">
                        <Textarea
                          value={cssCode}
                          onChange={(e) => setCssCode(e.target.value)}
                          className="min-h-[400px] font-mono text-sm border-0 rounded-none resize-none focus:ring-0 bg-gray-50"
                          placeholder="/* Write your CSS styles here */"
                        />
                        <div className="absolute top-2 right-2 text-xs text-gray-400 bg-white px-2 py-1 rounded">
                          CSS3
                        </div>
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="js" className="m-0 border-0">
                      <div className="bg-gradient-to-r from-yellow-600 to-orange-600 text-white px-6 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                            <Zap className="w-4 h-4" />
                          </div>
                          <div>
                            <h3 className="font-semibold">JavaScript Editor</h3>
                            <p className="text-xs text-yellow-100">Add interactivity to your page</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="bg-white/20 text-white border-0">
                            Lines: {jsCode.split('\n').length}
                          </Badge>
                          <Button
                            onClick={() => copyToClipboard(jsCode)}
                            variant="ghost"
                            size="sm"
                            className="text-white hover:bg-white/20 h-8 w-8 p-0"
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="relative">
                        <Textarea
                          value={jsCode}
                          onChange={(e) => setJsCode(e.target.value)}
                          className="min-h-[400px] font-mono text-sm border-0 rounded-none resize-none focus:ring-0 bg-gray-50"
                          placeholder="// Write your JavaScript code here"
                        />
                        <div className="absolute top-2 right-2 text-xs text-gray-400 bg-white px-2 py-1 rounded">
                          ES6+
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            )}

            {/* Input/Output - Only show for code compiler mode */}
            {compilerMode === 'code' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-0 shadow-xl">
                  <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
                    <CardTitle className="flex items-center gap-2">
                      <Terminal className="w-5 h-5" />
                      Input
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      className="min-h-[200px] font-mono text-sm border-0 rounded-none resize-none focus:ring-0"
                      placeholder="Enter input for your program..."
                    />
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-xl">
                  <CardHeader className={`text-white rounded-t-lg ${
                    executionResult?.success === true ? 'bg-gradient-to-r from-green-600 to-emerald-600' :
                    executionResult?.success === false ? 'bg-gradient-to-r from-red-600 to-pink-600' :
                    'bg-gradient-to-r from-gray-600 to-gray-700'
                  }`}>
                    <CardTitle className="flex items-center gap-2">
                      {executionResult?.success === true ? <CheckCircle className="w-5 h-5" /> :
                       executionResult?.success === false ? <XCircle className="w-5 h-5" /> :
                       <Terminal className="w-5 h-5" />}
                      Output
                      {executionResult && (
                        <Badge variant="secondary" className="ml-auto">
                          <Clock className="w-3 h-3 mr-1" />
                          {executionResult.executionTime}ms
                        </Badge>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="relative">
                      {output && (
                        <Button
                          onClick={() => copyToClipboard(output)}
                          variant="ghost"
                          size="sm"
                          className="absolute top-2 right-2 z-10 bg-white bg-opacity-80 hover:bg-opacity-100"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      )}
                      <div className="p-4">
                        <pre className="font-mono text-sm whitespace-pre-wrap min-h-[160px] max-h-[200px] overflow-auto bg-gray-50 p-3 rounded border leading-relaxed">
                          {output || (
                            <span className="text-gray-400 italic">
                              Output will appear here after running your code...
                            </span>
                          )}
                        </pre>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Frontend Preview & Stats */}
            {compilerMode === 'frontend' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-0 shadow-xl bg-gradient-to-br from-green-50 to-emerald-50">
                  <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-t-lg">
                    <CardTitle className="flex items-center gap-2">
                      <Globe className="w-5 h-5" />
                      Live Preview
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="text-center space-y-4">
                      <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto">
                        <Monitor className="w-8 h-8 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800 mb-2">Ready to Preview</h3>
                        <p className="text-sm text-gray-600 mb-4">
                          Your project will open in a new browser window
                        </p>
                      </div>
                      <Button
                        onClick={executeCode}
                        disabled={isExecuting}
                        className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                      >
                        {isExecuting ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Globe className="w-4 h-4 mr-2" />
                        )}
                        {isExecuting ? 'Opening...' : 'Preview Project'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-50 to-indigo-50">
                  <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      Project Stats
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                            <FileText className="w-4 h-4 text-orange-600" />
                          </div>
                          <span className="font-medium text-gray-700">HTML</span>
                        </div>
                        <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                          {htmlCode.split('\n').length} lines
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Sparkles className="w-4 h-4 text-blue-600" />
                          </div>
                          <span className="font-medium text-gray-700">CSS</span>
                        </div>
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                          {cssCode.split('\n').length} lines
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                            <Zap className="w-4 h-4 text-yellow-600" />
                          </div>
                          <span className="font-medium text-gray-700">JavaScript</span>
                        </div>
                        <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                          {jsCode.split('\n').length} lines
                        </Badge>
                      </div>
                      
                      <div className="pt-2 border-t">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-gray-800">
                            {htmlCode.split('\n').length + cssCode.split('\n').length + jsCode.split('\n').length}
                          </div>
                          <div className="text-sm text-gray-600">Total Lines of Code</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>

          {/* AI Assistant & Sidebar */}
          <div className="space-y-6 xl:col-span-1">
            {/* AI Assistant */}
            <Card className="border-0 shadow-xl bg-gradient-to-br from-purple-50 to-indigo-50">
              <CardHeader className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  AI Assistant
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    onClick={() => getAiAssistance('explain')}
                    disabled={isAiLoading}
                    variant="outline"
                    size="sm"
                    className="text-xs"
                  >
                    <Brain className="w-3 h-3 mr-1" />
                    Explain
                  </Button>
                  <Button
                    onClick={() => getAiAssistance('debug')}
                    disabled={isAiLoading}
                    variant="outline"
                    size="sm"
                    className="text-xs"
                  >
                    <Zap className="w-3 h-3 mr-1" />
                    Debug
                  </Button>
                  <Button
                    onClick={() => getAiAssistance('optimize')}
                    disabled={isAiLoading}
                    variant="outline"
                    size="sm"
                    className="text-xs"
                  >
                    <Lightbulb className="w-3 h-3 mr-1" />
                    Optimize
                  </Button>
                  <Button
                    onClick={() => getAiAssistance('complete')}
                    disabled={isAiLoading}
                    variant="outline"
                    size="sm"
                    className="text-xs"
                  >
                    <FileText className="w-3 h-3 mr-1" />
                    Complete
                  </Button>
                </div>
                
                {isAiLoading && (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
                    <span className="ml-2 text-sm text-gray-600">AI is thinking...</span>
                  </div>
                )}
                
                {aiAssistance && (
                  <div className="bg-white rounded-lg border border-purple-200 shadow-sm">
                    <div className="flex items-center justify-between p-3 border-b border-purple-100 bg-purple-50">
                      <h4 className="font-semibold text-purple-800 text-sm">AI Response</h4>
                      <div className="flex items-center space-x-1">
                        <Button
                          onClick={() => setShowAiModal(true)}
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-purple-600 hover:bg-purple-100"
                          title="Expand to full view"
                        >
                          <Maximize2 className="w-3 h-3" />
                        </Button>
                        <Button
                          onClick={() => copyToClipboard(aiAssistance)}
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-purple-600 hover:bg-purple-100"
                          title="Copy to clipboard"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="prose prose-sm max-w-none">
                        <div 
                          className="text-sm leading-relaxed max-h-[400px] overflow-auto bg-gray-50 p-4 rounded border"
                          style={{ whiteSpace: 'pre-wrap', fontFamily: 'ui-sans-serif, system-ui, sans-serif' }}
                          dangerouslySetInnerHTML={{
                            __html: aiAssistance
                              .replace(/\*\*(.*?)\*\*/g, '<strong style="font-weight: 600; color: #1f2937;">$1</strong>')
                              .replace(/\*(.*?)\*/g, '<em style="font-style: italic; color: #4b5563;">$1</em>')
                              .replace(/^# (.*$)/gm, '<h1 style="font-size: 1.125rem; font-weight: bold; margin: 0.75rem 0 0.5rem 0; color: #111827;">$1</h1>')
                              .replace(/^## (.*$)/gm, '<h2 style="font-size: 1rem; font-weight: bold; margin: 0.75rem 0 0.5rem 0; color: #1f2937;">$1</h2>')
                              .replace(/^### (.*$)/gm, '<h3 style="font-size: 0.875rem; font-weight: bold; margin: 0.5rem 0 0.25rem 0; color: #374151;">$1</h3>')
                              .replace(/^• (.*$)/gm, '<li style="margin-left: 1rem; margin-bottom: 0.125rem;">$1</li>')
                              .replace(/```([\s\S]*?)```/g, '<pre style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 0.375rem; padding: 0.75rem; margin: 0.5rem 0; overflow-x: auto; font-family: monospace;"><code>$1</code></pre>')
                              .replace(/`([^`]+)`/g, '<code style="background: #f1f5f9; padding: 0.125rem 0.25rem; border-radius: 0.25rem; font-size: 0.8125rem; font-family: monospace;">$1</code>')
                              .replace(/\n/g, '<br>')
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Saved Codes */}
            <Card className="border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <Save className="w-5 h-5" />
                  Saved Codes
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-2 max-h-[300px] overflow-auto">
                  {savedCodes.length > 0 ? (
                    savedCodes.map((savedCode) => (
                      <div
                        key={savedCode.id}
                        className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                        onClick={() => loadSavedCode(savedCode)}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium text-sm">{savedCode.title}</div>
                            <div className="text-xs text-gray-500">
                              {languages.find(l => l.value === savedCode.language)?.label}
                            </div>
                          </div>
                          <Badge variant="secondary" className="text-xs">
                            {new Date(savedCode.updated_at).toLocaleDateString()}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Save className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      <div className="text-sm">No saved codes yet</div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* AI Assistant Modal */}
        {showAiModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
              <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">{aiModalTitle}</h2>
                      <p className="text-purple-100 text-sm">AI-powered code assistance</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      onClick={() => copyToClipboard(aiModalContent)}
                      variant="ghost"
                      size="sm"
                      className="text-white hover:bg-white hover:bg-opacity-20"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy
                    </Button>
                    <Button
                      onClick={() => setShowAiModal(false)}
                      variant="ghost"
                      size="sm"
                      className="text-white hover:bg-white hover:bg-opacity-20"
                    >
                      ✕
                    </Button>
                  </div>
                </div>
              </div>
              <div className="p-6 overflow-auto max-h-[calc(90vh-120px)]">
                <div className="bg-gray-50 rounded-lg p-6 border">
                  <div className="prose prose-lg max-w-none">
                    <div 
                      className="whitespace-pre-wrap text-sm leading-relaxed text-gray-800 bg-white p-6 rounded border shadow-sm"
                      style={{ fontFamily: 'ui-sans-serif, system-ui, sans-serif' }}
                      dangerouslySetInnerHTML={{
                        __html: aiModalContent
                          .replace(/\*\*(.*?)\*\*/g, '<strong style="font-weight: 600; color: #1f2937;">$1</strong>')
                          .replace(/\*(.*?)\*/g, '<em style="font-style: italic; color: #4b5563;">$1</em>')
                          .replace(/^# (.*$)/gm, '<h1 style="font-size: 1.5rem; font-weight: bold; margin: 1.5rem 0 1rem 0; color: #111827; border-bottom: 2px solid #e5e7eb; padding-bottom: 0.5rem;">$1</h1>')
                          .replace(/^## (.*$)/gm, '<h2 style="font-size: 1.25rem; font-weight: bold; margin: 1.25rem 0 0.75rem 0; color: #1f2937;">$1</h2>')
                          .replace(/^### (.*$)/gm, '<h3 style="font-size: 1.125rem; font-weight: bold; margin: 1rem 0 0.5rem 0; color: #374151;">$1</h3>')
                          .replace(/^• (.*$)/gm, '<li style="margin-left: 1.5rem; margin-bottom: 0.25rem; list-style-type: disc;">$1</li>')
                          .replace(/^\d+\. (.*$)/gm, '<li style="margin-left: 1.5rem; margin-bottom: 0.25rem; list-style-type: decimal;">$1</li>')
                          .replace(/```([\s\S]*?)```/g, '<pre style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1.5rem; margin: 1rem 0; overflow-x: auto; font-family: monospace;"><code>$1</code></pre>')
                          .replace(/`([^`]+)`/g, '<code style="background: #f1f5f9; padding: 0.25rem 0.5rem; border-radius: 0.25rem; font-size: 0.875rem; font-family: monospace;">$1</code>')
                          .replace(/\n/g, '<br>')
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  );
};

export default CodeCompiler;