import React, { useState } from 'react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Play, Send, Code, CheckCircle, XCircle } from 'lucide-react';

interface SimpleCodingTestProps {
  title: string;
  description: string;
  onComplete: (result: any) => void;
}

const SimpleCodingTest: React.FC<SimpleCodingTestProps> = ({ title, description, onComplete }) => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('python');
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<any>(null);

  const sampleProblem = {
    title: "Simple Addition",
    description: "Write a function that adds two numbers and returns the result.",
    sampleInput: "add(2, 3)",
    expectedOutput: "5",
    testCases: [
      { input: "add(2, 3)", expected: "5" },
      { input: "add(10, 15)", expected: "25" },
      { input: "add(-5, 3)", expected: "-2" }
    ]
  };

  const languageTemplates = {
    python: `def add(a, b):
    # Write your code here
    return a + b

# Test your function
print(add(2, 3))`,
    java: `public class Solution {
    public static int add(int a, int b) {
        // Write your code here
        return a + b;
    }
    
    public static void main(String[] args) {
        System.out.println(add(2, 3));
    }
}`,
    cpp: `#include <iostream>
using namespace std;

int add(int a, int b) {
    // Write your code here
    return a + b;
}

int main() {
    cout << add(2, 3) << endl;
    return 0;
}`,
    javascript: `function add(a, b) {
    // Write your code here
    return a + b;
}

// Test your function
console.log(add(2, 3));`
  };

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    setCode(languageTemplates[newLanguage as keyof typeof languageTemplates] || '');
  };

  const handleRun = async () => {
    setIsRunning(true);
    
    // Simulate code execution
    setTimeout(() => {
      const mockResult = {
        success: true,
        output: "5\n25\n-2",
        testsPassed: 3,
        totalTests: 3,
        score: 100
      };
      
      setResult(mockResult);
      setIsRunning(false);
    }, 2000);
  };

  const handleSubmit = () => {
    const submissionResult = {
      code,
      language,
      score: result?.score || 0,
      maxScore: 100,
      testsPassed: result?.testsPassed || 0,
      totalTests: result?.totalTests || 3,
      completed: true
    };
    
    onComplete(submissionResult);
  };

  React.useEffect(() => {
    setCode(languageTemplates[language as keyof typeof languageTemplates] || '');
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="w-6 h-6 text-blue-600" />
            {title}
          </CardTitle>
          <p className="text-gray-600">{description}</p>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Problem Statement */}
        <Card>
          <CardHeader>
            <CardTitle>Problem Statement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">{sampleProblem.title}</h4>
              <p className="text-gray-700 mb-4">{sampleProblem.description}</p>
            </div>
            
            <div>
              <h5 className="font-medium mb-2">Sample Input:</h5>
              <code className="bg-gray-100 p-2 rounded block">{sampleProblem.sampleInput}</code>
            </div>
            
            <div>
              <h5 className="font-medium mb-2">Expected Output:</h5>
              <code className="bg-gray-100 p-2 rounded block">{sampleProblem.expectedOutput}</code>
            </div>

            <div>
              <h5 className="font-medium mb-2">Test Cases:</h5>
              <div className="space-y-2">
                {sampleProblem.testCases.map((testCase, index) => (
                  <div key={index} className="bg-gray-50 p-2 rounded text-sm">
                    <div><strong>Input:</strong> {testCase.input}</div>
                    <div><strong>Expected:</strong> {testCase.expected}</div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Code Editor */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Code Editor</CardTitle>
              <Select value={language} onValueChange={handleLanguageChange}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="python">Python</SelectItem>
                  <SelectItem value="java">Java</SelectItem>
                  <SelectItem value="cpp">C++</SelectItem>
                  <SelectItem value="javascript">JavaScript</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Write your code here..."
              className="font-mono text-sm min-h-[300px]"
            />
            
            <div className="flex gap-2">
              <Button 
                onClick={handleRun} 
                disabled={isRunning || !code.trim()}
                className="flex-1"
                variant="outline"
              >
                <Play className="w-4 h-4 mr-2" />
                {isRunning ? 'Running...' : 'Run Code'}
              </Button>
              <Button 
                onClick={handleSubmit} 
                disabled={!result || !result.success}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <Send className="w-4 h-4 mr-2" />
                Submit
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results */}
      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {result.success ? (
                <CheckCircle className="w-6 h-6 text-green-600" />
              ) : (
                <XCircle className="w-6 h-6 text-red-600" />
              )}
              Execution Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {result.testsPassed}/{result.totalTests}
                </div>
                <div className="text-sm text-green-700">Tests Passed</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{result.score}%</div>
                <div className="text-sm text-blue-700">Score</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <Badge variant={result.success ? "default" : "destructive"}>
                  {result.success ? "Passed" : "Failed"}
                </Badge>
              </div>
            </div>
            
            {result.output && (
              <div>
                <h5 className="font-medium mb-2">Output:</h5>
                <pre className="bg-gray-100 p-3 rounded text-sm overflow-x-auto">
                  {result.output}
                </pre>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SimpleCodingTest;