import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Sparkles, BookOpen, Code, Target, Trophy, Flame, 
  Clock, TrendingUp, Users, Zap, Star, Award 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

interface PracticeMode {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  duration: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  color: string;
}

interface Recommendation {
  id: string;
  name: string;
  priority: 'high' | 'medium' | 'low';
  reason: string;
  score?: number;
}

interface Achievement {
  id: string;
  name: string;
  icon: string;
  unlocked: boolean;
  description: string;
}

const EnhancedPractice = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [studyStreak, setStudyStreak] = useState(0);

  const practiceModes: PracticeMode[] = [
    {
      id: 'quick_review',
      name: 'Quick Review',
      description: '5 questions, 5 minutes',
      icon: <Zap className="w-5 h-5" />,
      duration: '5 min',
      difficulty: 'Easy',
      color: 'bg-green-500'
    },
    {
      id: 'weak_areas',
      name: 'Weak Areas Focus',
      description: 'Practice your challenging topics',
      icon: <Target className="w-5 h-5" />,
      duration: '10 min',
      difficulty: 'Medium',
      color: 'bg-orange-500'
    },
    {
      id: 'comprehensive',
      name: 'Deep Dive',
      description: '20 questions, comprehensive coverage',
      icon: <BookOpen className="w-5 h-5" />,
      duration: '20 min',
      difficulty: 'Hard',
      color: 'bg-purple-500'
    },
    {
      id: 'timed_challenge',
      name: 'Timed Challenge',
      description: 'Race against the clock',
      icon: <Clock className="w-5 h-5" />,
      duration: '15 min',
      difficulty: 'Medium',
      color: 'bg-blue-500'
    }
  ];

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    try {
      const studentId = localStorage.getItem('studentId') || 'demo_student';
      
      const [progressRes, recommendationsRes, achievementsRes] = await Promise.all([
        fetch(`http://localhost:5000/api/enhanced-practice/progress/${studentId}`),
        fetch(`http://localhost:5000/api/enhanced-practice/recommendations/${studentId}`),
        fetch(`http://localhost:5000/api/enhanced-practice/achievements/${studentId}`)
      ]);

      if (progressRes.ok) {
        const progressData = await progressRes.json();
        setProgress(progressData.progress);
        setStudyStreak(progressData.progress.studyStreak || 0);
      }

      if (recommendationsRes.ok) {
        const recData = await recommendationsRes.json();
        const allRecs = [
          ...recData.recommendations.weakAreas.map((w: any) => ({
            id: w.topic,
            name: w.topic,
            priority: w.priority,
            reason: `Low score: ${w.score}%`,
            score: w.score
          })),
          ...recData.recommendations.unpracticedTopics.map((t: any) => ({
            id: t.id,
            name: t.name,
            priority: t.priority,
            reason: 'Not practiced yet'
          })),
          ...recData.recommendations.popularTopics.map((p: any) => ({
            id: p.id,
            name: p.name,
            priority: p.priority,
            reason: `Popular topic (${p.attempts} attempts)`
          }))
        ];
        setRecommendations(allRecs);
      }

      if (achievementsRes.ok) {
        const achData = await achievementsRes.json();
        setAchievements(achData.achievements || []);
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
    }
  };

  const startPracticeMode = async (mode: PracticeMode) => {
    setLoading(true);
    try {
      const studentId = localStorage.getItem('studentId') || 'demo_student';
      
      const response = await fetch('http://localhost:5000/api/enhanced-practice/adaptive-practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          mode: mode.id,
          difficulty: mode.difficulty
        })
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('practiceSession', JSON.stringify({
          ...data.session,
          mode: mode.name,
          startTime: new Date().toISOString()
        }));
        
        toast.success(`Starting ${mode.name}!`);
        navigate('/practice/session');
      } else {
        toast.error('Failed to start practice session');
      }
    } catch (error) {
      console.error('Error starting practice:', error);
      toast.error('Failed to start practice session');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Flame className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Study Streak</p>
                <p className="text-2xl font-bold">{studyStreak} days</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Trophy className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Achievements</p>
                <p className="text-2xl font-bold">{achievements.filter(a => a.unlocked).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Score</p>
                <p className="text-2xl font-bold">{progress?.skillLevels?.[0]?.dataValues?.avgScore || 0}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <BookOpen className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Sessions</p>
                <p className="text-2xl font-bold">{progress?.totalSessions || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="practice" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="practice">Practice Modes</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="practice" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                Choose Your Practice Mode
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {practiceModes.map((mode) => (
                  <Card key={mode.id} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className={`p-2 rounded-lg ${mode.color} text-white`}>
                          {mode.icon}
                        </div>
                        <Badge variant="outline">{mode.difficulty}</Badge>
                      </div>
                      <h3 className="font-semibold mb-2">{mode.name}</h3>
                      <p className="text-sm text-gray-600 mb-3">{mode.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">{mode.duration}</span>
                        <Button 
                          size="sm" 
                          onClick={() => startPracticeMode(mode)}
                          disabled={loading}
                        >
                          Start
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Personalized Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recommendations.slice(0, 8).map((rec) => (
                  <div key={rec.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium">{rec.name}</h4>
                      <p className="text-sm text-gray-600">{rec.reason}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(rec.priority)}>
                        {rec.priority}
                      </Badge>
                      <Button size="sm" variant="outline">
                        Practice
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="progress" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Your Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {progress?.skillLevels?.slice(0, 5).map((skill: any, index: number) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-medium">{skill.topic?.name || 'Unknown Topic'}</span>
                      <span className="text-sm text-gray-600">
                        {Math.round(skill.dataValues.avgScore)}% avg
                      </span>
                    </div>
                    <Progress value={skill.dataValues.avgScore} className="h-2" />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{skill.dataValues.attempts} attempts</span>
                      <span>Best: {skill.dataValues.bestScore}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Achievements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {achievements.map((achievement) => (
                  <div 
                    key={achievement.id}
                    className={`p-4 border rounded-lg ${
                      achievement.unlocked 
                        ? 'bg-yellow-50 border-yellow-200' 
                        : 'bg-gray-50 border-gray-200 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{achievement.icon}</div>
                      <div>
                        <h4 className="font-medium">{achievement.name}</h4>
                        <p className="text-sm text-gray-600">{achievement.description}</p>
                      </div>
                      {achievement.unlocked && (
                        <Award className="w-5 h-5 text-yellow-600 ml-auto" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedPractice;