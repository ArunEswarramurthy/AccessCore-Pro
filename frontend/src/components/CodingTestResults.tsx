import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, MemoryStick, Code, Trophy } from 'lucide-react';

interface CodingResult {
  questionNumber: number;
  questionName: string;
  language: string;
  grade: string;
  status: string;
  testCasesPassed: number;
  totalTestCases: number;
  score: number;
  maxScore: number;
  percentage: number;
  executionTime: number;
  memoryUsed: number;
  userCode?: string;
}

interface CodingTestResultsProps {
  results: CodingResult[];
}

const CodingTestResults: React.FC<CodingTestResultsProps> = ({ results }) => {
  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A+': return 'bg-green-600 text-white';
      case 'A': return 'bg-green-500 text-white';
      case 'B+': return 'bg-blue-500 text-white';
      case 'B': return 'bg-blue-400 text-white';
      case 'C': return 'bg-yellow-500 text-white';
      case 'D': return 'bg-orange-500 text-white';
      default: return 'bg-red-500 text-white';
    }
  };

  const getStatusIcon = (status: string) => {
    return status === 'All Passed' ? 
      <CheckCircle className="w-4 h-4 text-green-600" /> : 
      <XCircle className="w-4 h-4 text-red-600" />;
  };

  return (
    <div className="space-y-4">
      {results.map((result, index) => (
        <Card key={index} className="border-l-4 border-l-purple-500">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <Code className="w-5 h-5 text-purple-600" />
                Q{result.questionNumber}: {result.questionName}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge className={getGradeColor(result.grade)}>
                  Grade: {result.grade}
                </Badge>
                <Badge variant="outline" className="text-purple-600 border-purple-200">
                  {result.language}
                </Badge>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              {/* Status */}
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                {getStatusIcon(result.status)}
                <div>
                  <p className="text-sm font-medium text-gray-900">{result.status}</p>
                  <p className="text-xs text-gray-500">Status</p>
                </div>
              </div>

              {/* Test Cases */}
              <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
                <Trophy className="w-4 h-4 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {result.testCasesPassed}/{result.totalTestCases}
                  </p>
                  <p className="text-xs text-gray-500">Test Cases</p>
                </div>
              </div>

              {/* Success Rate */}
              <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{result.percentage}% Success</p>
                  <p className="text-xs text-gray-500">Success Rate</p>
                </div>
              </div>

              {/* Score */}
              <div className="flex items-center gap-2 p-3 bg-purple-50 rounded-lg">
                <Trophy className="w-4 h-4 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {result.score}/{result.maxScore}
                  </p>
                  <p className="text-xs text-gray-500">Score</p>
                </div>
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-lg font-bold text-gray-900">{result.score}</p>
                <p className="text-sm text-gray-600">Points Earned</p>
              </div>
              
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-center gap-1">
                  <Clock className="w-4 h-4 text-gray-600" />
                  <p className="text-lg font-bold text-gray-900">{result.executionTime}ms</p>
                </div>
                <p className="text-sm text-gray-600">Execution Time</p>
                <p className="text-xs text-gray-500">Runtime</p>
              </div>
              
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-center gap-1">
                  <MemoryStick className="w-4 h-4 text-gray-600" />
                  <p className="text-lg font-bold text-gray-900">{result.memoryUsed}KB</p>
                </div>
                <p className="text-sm text-gray-600">Memory Used</p>
                <p className="text-xs text-gray-500">Peak Usage</p>
              </div>
            </div>

            {/* Code Preview */}
            {result.userCode && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Submitted Code:</h4>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                  <pre className="text-sm">
                    <code>{result.userCode}</code>
                  </pre>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default CodingTestResults;