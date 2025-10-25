import React from 'react';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle, Info, Zap } from 'lucide-react';

interface CodeAnalysis {
  type: 'error' | 'warning' | 'info' | 'optimization';
  message: string;
  line?: number;
  suggestion?: string;
}

interface CodeAnalyzerProps {
  code: string;
  language: string;
}

const CodeAnalyzer: React.FC<CodeAnalyzerProps> = ({ code, language }) => {
  const analyzeCode = (): CodeAnalysis[] => {
    const analysis: CodeAnalysis[] = [];
    const lines = code.split('\n');

    // React/JSX Analysis
    if (language === 'jsx' || language === 'tsx') {
      // Check for missing keys in map
      lines.forEach((line, index) => {
        if (line.includes('.map(') && !line.includes('key=')) {
          analysis.push({
            type: 'error',
            message: 'Missing key prop in map function',
            line: index + 1,
            suggestion: 'Add key={item.id} or key={index} to mapped elements'
          });
        }
      });

      // Check for useState without useEffect
      const hasUseState = code.includes('useState');
      const hasUseEffect = code.includes('useEffect');
      if (hasUseState && !hasUseEffect) {
        analysis.push({
          type: 'info',
          message: 'Consider using useEffect for side effects',
          suggestion: 'Add useEffect hook for API calls or subscriptions'
        });
      }

      // Check for console.log
      lines.forEach((line, index) => {
        if (line.includes('console.log')) {
          analysis.push({
            type: 'warning',
            message: 'Console.log found',
            line: index + 1,
            suggestion: 'Remove console.log statements in production'
          });
        }
      });

      // Check for fetch without error handling
      if (code.includes('fetch') && !code.includes('catch')) {
        analysis.push({
          type: 'error',
          message: 'Missing error handling for fetch',
          suggestion: 'Add .catch() or try-catch block for API calls'
        });
      }
    }

    // General JavaScript Analysis
    if (code.includes('var ')) {
      analysis.push({
        type: 'optimization',
        message: 'Use const/let instead of var',
        suggestion: 'Replace var with const or let for better scope control'
      });
    }

    // Performance optimizations
    if (code.includes('onClick={() =>')) {
      analysis.push({
        type: 'optimization',
        message: 'Inline arrow functions in JSX',
        suggestion: 'Use useCallback or define functions outside render'
      });
    }

    return analysis;
  };

  const analysis = analyzeCode();

  const getIcon = (type: string) => {
    switch (type) {
      case 'error': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'info': return <Info className="w-4 h-4 text-blue-500" />;
      case 'optimization': return <Zap className="w-4 h-4 text-purple-500" />;
      default: return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
  };

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'error': return 'bg-red-100 text-red-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'info': return 'bg-blue-100 text-blue-800';
      case 'optimization': return 'bg-purple-100 text-purple-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  if (analysis.length === 0) {
    return (
      <div className="flex items-center gap-2 p-4 bg-green-50 rounded-lg">
        <CheckCircle className="w-5 h-5 text-green-500" />
        <span className="text-green-700 font-medium">No issues found! Code looks good.</span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="font-medium text-gray-900">Code Analysis Results</h3>
      {analysis.map((item, index) => (
        <div key={index} className="p-3 border rounded-lg bg-white">
          <div className="flex items-start gap-3">
            {getIcon(item.type)}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Badge className={getBadgeColor(item.type)}>
                  {item.type.toUpperCase()}
                </Badge>
                {item.line && (
                  <span className="text-xs text-gray-500">Line {item.line}</span>
                )}
              </div>
              <p className="text-sm text-gray-800 mb-1">{item.message}</p>
              {item.suggestion && (
                <p className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                  💡 {item.suggestion}
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CodeAnalyzer;