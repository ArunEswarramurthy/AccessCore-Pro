import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Sparkles, 
  BookOpen, 
  Code, 
  Loader2, 
  Clock, 
  History
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import StudentLayout from '@/components/StudentLayout';
import { API_BASE_URL } from '@/config/api';

const AIPracticeGenerator = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [questionType, setQuestionType] = useState('mcq');
  const [questionCount, setQuestionCount] = useState(5);
  const [testDuration, setTestDuration] = useState(30);
  const [difficulty, setDifficulty] = useState('medium');

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a topic to generate questions');
      return;
    }

    const studentName = localStorage.getItem('studentName') || 'Student';
    const studentId = localStorage.getItem('studentId') || 'student_' + Date.now();

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/ai-practice/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          questionType,
          questionCount,
          difficulty
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        if (!data.success || !data.questions || data.questions.length === 0) {
          throw new Error('No questions received from API');
        }
        
        const testData = {
          questions: data.questions,
          questionType: data.questionType || questionType,
          prompt: data.prompt || prompt,
          testDuration,
          difficulty,
          studentName,
          studentId,
          timestamp: new Date().toISOString(),
          isFallback: data.fallback || false
        };

        console.log('Storing test data:', testData);
        console.log('Questions structure:', data.questions[0]);
        
        localStorage.setItem('aiGeneratedQuestions', JSON.stringify(testData));
        
        // Verify storage
        const stored = localStorage.getItem('aiGeneratedQuestions');
        if (stored) {
          console.log('✅ Data stored successfully');
          toast.success(`Generated ${data.questions.length} questions!`);
        } else {
          console.error('❌ Failed to store data');
          toast.error('Failed to store test data');
          return;
        }
        
        setTimeout(() => {
          if (questionType === 'coding') {
            navigate('/ai-practice/coding-test');
          } else {
            navigate('/ai-practice/mcq-test');
          }
        }, 100);
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to generate questions');
      }
    } catch (error) {
      console.error('Generation error:', error);
      toast.error('Failed to generate questions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const questionTypes = [
    {
      id: 'mcq',
      title: 'Multiple Choice',
      description: 'Quick assessment with instant feedback',
      icon: BookOpen,
      color: 'from-blue-500 to-cyan-500',
      maxQuestions: 50
    },
    {
      id: 'coding',
      title: 'Coding Challenge',
      description: 'Scenario-based problems with hints & 5 test cases',
      icon: Code,
      color: 'from-purple-500 to-pink-500',
      maxQuestions: 10
    }
  ];

  const difficulties = [
    { id: 'easy', label: 'Easy', color: 'bg-green-500', description: 'Perfect for beginners' },
    { id: 'medium', label: 'Medium', color: 'bg-yellow-500', description: 'Balanced challenge' },
    { id: 'hard', label: 'Hard', color: 'bg-red-500', description: 'Expert level' }
  ];

  return (
    <StudentLayout>
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-4xl mx-auto p-6">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Code className="w-7 h-7 text-white" />
              </div>
              <div className="text-left">
                <div className="text-2xl font-bold text-blue-600">AccessCore Pro</div>
                <div className="text-sm text-gray-500">Smart Learning & Assessment Platform</div>
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">🤖 AI Practice Generator</h1>
            <p className="text-gray-600">Create scenario-based practice tests with comprehensive test cases and hints</p>
            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              Powered by Groq AI
            </div>
          </div>

          {/* Topic Input */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-600" />
                What do you want to practice?
              </h3>
              <Textarea
                placeholder="🌟 Describe your coding challenge scenario:

Examples:
• 'E-commerce shopping cart with dynamic pricing and inventory management'
• 'Banking system with transaction processing and fraud detection'
• 'Social media platform with user feed algorithms and content ranking'
• 'Task management system with priority queues and deadline tracking'
• 'Game leaderboard with real-time score updates and rankings'
• 'Library book management system with search and recommendation features'
• 'Restaurant order processing system with queue management'"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="min-h-[120px] resize-none text-sm"
              />
              <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-700">
                  💡 <strong>Pro Tip:</strong> The more specific your scenario, the better the AI can create realistic problems with 2-3 examples, 5 test cases, and smart hints for each question.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Question Type */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">Question Type</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {questionTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <button
                      key={type.id}
                      onClick={() => setQuestionType(type.id)}
                      className={`p-4 rounded-lg border-2 transition-all text-left ${
                        questionType === type.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${type.color} flex items-center justify-center`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium">{type.title}</h4>
                          <p className="text-sm text-gray-600">{type.description}</p>
                          <Badge variant="outline" className="text-xs mt-1">
                            Up to {type.maxQuestions} questions
                          </Badge>
                        </div>
                        {questionType === type.id && (
                          <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full" />
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Test Settings */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">Test Settings</h3>
              
              {/* Difficulty */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-3">Difficulty Level</label>
                <div className="grid grid-cols-3 gap-3">
                  {difficulties.map((diff) => (
                    <button
                      key={diff.id}
                      onClick={() => setDifficulty(diff.id)}
                      className={`p-3 rounded-lg border-2 transition-all text-center ${
                        difficulty === diff.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`w-6 h-6 ${diff.color} rounded-full mx-auto mb-2`} />
                      <div className="font-medium text-sm">{diff.label}</div>
                      <div className="text-xs text-gray-500">{diff.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Count and Duration */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Number of Questions</label>
                  <Input
                    type="number"
                    min="1"
                    max={questionType === 'mcq' ? 50 : 10}
                    value={questionCount}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      const max = questionType === 'mcq' ? 50 : 10;
                      setQuestionCount(Math.min(Math.max(val || 1, 1), max));
                    }}
                    placeholder="Enter number"
                  />
                  <p className="text-xs text-gray-500 mt-1">Max: {questionType === 'mcq' ? 50 : 10}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Duration (minutes)</label>
                  <Input
                    type="number"
                    min="1"
                    max="300"
                    value={testDuration}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setTestDuration(Math.min(Math.max(val || 1, 1), 300));
                    }}
                    placeholder="Enter minutes"
                  />
                  <p className="text-xs text-gray-500 mt-1">Max: 300 minutes</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={handleGenerate} 
              disabled={loading || !prompt.trim()}
              className="bg-blue-600 hover:bg-blue-700 px-8 py-3 text-lg font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generate Test
                </>
              )}
            </Button>
            
            <Button 
              variant="outline" 
              onClick={() => navigate('/ai-practice/history')}
            >
              <History className="w-4 h-4 mr-2" />
              View History
            </Button>
          </div>
          
          {/* Test Preview */}
          {prompt && (
            <Card className="mt-6">
              <CardContent className="p-4">
                <h4 className="font-medium mb-3">Test Preview</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Type:</span>
                    <div className="font-medium">{questionType.toUpperCase()}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Questions:</span>
                    <div className="font-medium">{questionCount}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Duration:</span>
                    <div className="font-medium">{testDuration}m</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Difficulty:</span>
                    <div className="font-medium capitalize">{difficulty}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </StudentLayout>
  );
};

export default AIPracticeGenerator;