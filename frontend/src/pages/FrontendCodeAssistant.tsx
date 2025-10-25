import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Code, Bug, Zap, CheckCircle, Copy, Download, Play } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import StudentLayout from '@/components/StudentLayout';
import CodeAnalyzer from '@/components/CodeAnalyzer';

const FrontendCodeAssistant = () => {
  const [code, setCode] = useState('');
  const [action, setAction] = useState('explain');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [language, setLanguage] = useState('jsx');

  const actions = [
    { value: 'explain', label: 'Explain Code', icon: Code, color: 'blue' },
    { value: 'debug', label: 'Debug Issues', icon: Bug, color: 'red' },
    { value: 'optimize', label: 'Optimize Code', icon: Zap, color: 'yellow' },
    { value: 'complete', label: 'Complete Code', icon: CheckCircle, color: 'green' }
  ];

  const processCode = async () => {
    if (!code.trim()) {
      toast({ title: "Error", description: "Please enter some code", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      // Simulate AI processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      let response = '';
      switch (action) {
        case 'explain':
          response = generateExplanation(code);
          break;
        case 'debug':
          response = generateDebugSuggestions(code);
          break;
        case 'optimize':
          response = generateOptimizations(code);
          break;
        case 'complete':
          response = generateCompletion(code);
          break;
      }
      
      setResult(response);
      toast({ title: "Success", description: "Code processed successfully!" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to process code", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const generateExplanation = (code: string) => {
    const lines = code.split('\n');
    let explanation = "## Code Explanation\n\n";
    
    if (code.includes('useState')) {
      explanation += "**React Hooks Detected:**\n- `useState`: Manages component state\n\n";
    }
    if (code.includes('useEffect')) {
      explanation += "**Side Effects:**\n- `useEffect`: Handles component lifecycle and side effects\n\n";
    }
    if (code.includes('function') || code.includes('=>')) {
      explanation += "**Functions:**\n- Function definitions found for component logic\n\n";
    }
    if (code.includes('return')) {
      explanation += "**JSX Return:**\n- Component renders JSX elements\n\n";
    }
    
    explanation += `**Code Structure:**\n- Total lines: ${lines.length}\n- Complexity: ${lines.length > 50 ? 'High' : lines.length > 20 ? 'Medium' : 'Low'}`;
    
    return explanation;
  };

  const generateDebugSuggestions = (code: string) => {
    let suggestions = "## Debug Suggestions\n\n";
    const issues = [];
    
    if (code.includes('console.log')) {
      issues.push("Remove console.log statements in production");
    }
    if (!code.includes('try') && code.includes('fetch')) {
      issues.push("Add error handling for API calls");
    }
    if (code.includes('useState') && !code.includes('useEffect')) {
      issues.push("Consider useEffect for side effects");
    }
    if (code.includes('map') && !code.includes('key=')) {
      issues.push("Add key prop to mapped elements");
    }
    
    if (issues.length === 0) {
      suggestions += "✅ No obvious issues detected!\n\n**Best Practices:**\n- Code looks clean\n- Consider adding TypeScript types\n- Add proper error boundaries";
    } else {
      suggestions += "**Issues Found:**\n";
      issues.forEach((issue, i) => {
        suggestions += `${i + 1}. ${issue}\n`;
      });
    }
    
    return suggestions;
  };

  const generateOptimizations = (code: string) => {
    let optimizations = "## Optimization Suggestions\n\n";
    
    if (code.includes('useState')) {
      optimizations += "**State Management:**\n- Use useCallback for event handlers\n- Consider useMemo for expensive calculations\n\n";
    }
    if (code.includes('map')) {
      optimizations += "**Rendering:**\n- Add React.memo for pure components\n- Use virtualization for large lists\n\n";
    }
    if (code.includes('fetch')) {
      optimizations += "**API Calls:**\n- Implement caching with React Query\n- Add loading states and error handling\n\n";
    }
    
    optimizations += "**Performance Tips:**\n- Lazy load components\n- Optimize bundle size\n- Use proper key props";
    
    return optimizations;
  };

  const generateCompletion = (code: string) => {
    let completion = "## Code Completion\n\n";
    
    if (code.includes('const [') && !code.includes('useEffect')) {
      completion += "```jsx\nuseEffect(() => {\n  // Add side effects here\n}, []);\n```\n\n";
    }
    if (code.includes('fetch') && !code.includes('catch')) {
      completion += "```jsx\n.catch(error => {\n  console.error('Error:', error);\n  setError(error.message);\n});\n```\n\n";
    }
    if (code.includes('map') && !code.includes('key=')) {
      completion += "```jsx\n{items.map((item, index) => (\n  <div key={item.id || index}>\n    {item.name}\n  </div>\n))}\n```\n\n";
    }
    
    completion += "**Suggested Additions:**\n- Error boundaries\n- Loading states\n- TypeScript interfaces\n- Unit tests";
    
    return completion;
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    toast({ title: "Copied", description: "Result copied to clipboard!" });
  };

  const downloadResult = () => {
    const blob = new Blob([result], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `code-${action}-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedAction = actions.find(a => a.value === action);

  return (
    <StudentLayout>
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">Frontend Code AI Assistant</h1>
          <p className="text-purple-100">Explain, Debug, Optimize & Complete your frontend code</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="w-5 h-5" />
                Code Input
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Select Action</label>
                <Select value={action} onValueChange={setAction}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {actions.map(act => (
                      <SelectItem key={act.value} value={act.value}>
                        <div className="flex items-center gap-2">
                          <act.icon className="w-4 h-4" />
                          {act.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium">Your Code</label>
                  <div className="flex items-center gap-2">
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="jsx">JSX</SelectItem>
                        <SelectItem value="tsx">TSX</SelectItem>
                        <SelectItem value="js">JS</SelectItem>
                        <SelectItem value="ts">TS</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAnalysis(!showAnalysis)}
                    >
                      <Play className="w-4 h-4" />
                      Analyze
                    </Button>
                  </div>
                </div>
                <Textarea
                  placeholder="Paste your React/JavaScript/TypeScript code here..."
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="min-h-[300px] font-mono text-sm"
                />
              </div>

              {showAnalysis && code && (
                <div className="mt-4">
                  <CodeAnalyzer code={code} language={language} />
                </div>
              )}

              <Button 
                onClick={processCode} 
                disabled={loading}
                className="w-full"
                size="lg"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Processing...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    {selectedAction?.icon && <selectedAction.icon className="w-4 h-4" />}
                    {selectedAction?.label}
                  </div>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Output Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {selectedAction?.icon && <selectedAction.icon className="w-5 h-5" />}
                  AI Analysis Result
                </CardTitle>
                {result && (
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={copyToClipboard}>
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={downloadResult}>
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {result ? (
                <div className="space-y-4">
                  <Badge className={`bg-${selectedAction?.color}-100 text-${selectedAction?.color}-800`}>
                    {selectedAction?.label} Complete
                  </Badge>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <pre className="whitespace-pre-wrap text-sm">{result}</pre>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Code className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>Enter your code and select an action to get AI assistance</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Examples */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Examples</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {actions.map(act => (
                <Button
                  key={act.value}
                  variant="outline"
                  className="h-auto p-4 flex flex-col items-center gap-2"
                  onClick={() => {
                    setAction(act.value);
                    setCode(getExampleCode(act.value));
                  }}
                >
                  <act.icon className="w-6 h-6" />
                  <span className="font-medium">{act.label}</span>
                  <span className="text-xs text-gray-500">Load example</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
};

const getExampleCode = (action: string) => {
  const examples = {
    explain: `import React, { useState, useEffect } from 'react';

const UserProfile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    const response = await fetch('/api/user');
    const userData = await response.json();
    setUser(userData);
    setLoading(false);
  };

  return (
    <div>
      {loading ? <p>Loading...</p> : <h1>{user?.name}</h1>}
    </div>
  );
};`,
    debug: `const TodoList = () => {
  const [todos, setTodos] = useState([]);
  
  console.log(todos); // Debug log
  
  const addTodo = (text) => {
    setTodos([...todos, { text, id: Math.random() }]);
  };
  
  return (
    <div>
      {todos.map(todo => (
        <div>{todo.text}</div>
      ))}
    </div>
  );
};`,
    optimize: `const ExpensiveComponent = ({ items }) => {
  const [filter, setFilter] = useState('');
  
  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(filter.toLowerCase())
  );
  
  const handleClick = () => {
    console.log('Clicked');
  };
  
  return (
    <div>
      <input onChange={(e) => setFilter(e.target.value)} />
      {filteredItems.map(item => (
        <div key={item.id} onClick={handleClick}>
          {item.name}
        </div>
      ))}
    </div>
  );
};`,
    complete: `const DataFetcher = () => {
  const [data, setData] = useState(null);
  
  const fetchData = async () => {
    const response = await fetch('/api/data');
    // Missing error handling
    const result = await response.json();
    setData(result);
  };
  
  return (
    <div>
      <button onClick={fetchData}>Fetch Data</button>
      {/* Missing loading state */}
    </div>
  );
};`
  };
  
  return examples[action] || '';
};

export default FrontendCodeAssistant;