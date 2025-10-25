import React, { useState, useEffect } from 'react';
import StudentLayout from '../components/StudentLayout';
import UniversalAIChatbot from '../components/UniversalAIChatbot';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Progress } from '../components/ui/progress';
import { BookOpen, Play, FileText, Video, Clock, Users, Star, MessageCircle, Search, Filter, Youtube, Download, CheckCircle, Award, GraduationCap, TrendingUp, Target, ChevronDown, ChevronUp, Maximize2, Minimize2, Code, Calendar, Trophy, Zap, Heart, Share2, ExternalLink, Copy, Settings, Grid, List } from 'lucide-react';

interface Course {
  id: number;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  estimatedDuration: number;
  modules: Module[];
}

interface Module {
  id: number;
  title: string;
  description: string;
  contents: Content[];
}

interface Content {
  id: number;
  title: string;
  type: string;
  content: string;
  videoUrl: string;
  duration: number;
  testId?: number;
}

interface Enrollment {
  id: number;
  progress: number;
  enrolledAt: string;
  course: Course;
}

const StudentCourses: React.FC = () => {
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [enrolledCourses, setEnrolledCourses] = useState<Enrollment[]>([]);
  const [activeTab, setActiveTab] = useState('available');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [showComments, setShowComments] = useState(false);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<number>>(new Set());
  const [selectedContent, setSelectedContent] = useState<Content | null>(null);
  const [newComment, setNewComment] = useState('');
  const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set());
  const [expandedContent, setExpandedContent] = useState<Set<number>>(new Set());
  const [completedContent, setCompletedContent] = useState<Set<number>>(new Set());
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'recent' | 'progress' | 'title'>('recent');
  const [showOnlyIncomplete, setShowOnlyIncomplete] = useState(false);

  const getYouTubeVideoId = (url: string): string => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : '';
  };

  useEffect(() => {
    fetchAvailableCourses();
    fetchEnrolledCourses();
    // Auto-expand first module for better UX
    if (enrolledCourses.length > 0 && enrolledCourses[0].course.modules?.length > 0) {
      setExpandedModules(new Set([enrolledCourses[0].course.modules[0].id]));
    }
  }, []);

  // Auto-expand modules when enrolled courses change
  useEffect(() => {
    if (enrolledCourses.length > 0 && expandedModules.size === 0) {
      const firstModuleId = enrolledCourses[0].course.modules?.[0]?.id;
      if (firstModuleId) {
        setExpandedModules(new Set([firstModuleId]));
      }
    }
  }, [enrolledCourses, expandedModules.size]);

  // Load completed content from localStorage
  useEffect(() => {
    enrolledCourses.forEach(enrollment => {
      const saved = localStorage.getItem(`completed_content_${enrollment.id}`);
      if (saved) {
        const completedIds = JSON.parse(saved);
        setCompletedContent(prev => new Set([...prev, ...completedIds]));
      }
    });
  }, [enrolledCourses]);

  const fetchAvailableCourses = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/courses', {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const data = await response.json();
          if (data.success) {
            setAvailableCourses(data.courses || []);
          } else {
            console.error('API error:', data.message);
            setAvailableCourses([]);
          }
        } else {
          console.error('Expected JSON response but got:', contentType);
          setAvailableCourses([]);
        }
      } else {
        console.error('HTTP error:', response.status, response.statusText);
        setAvailableCourses([]);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
      setAvailableCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrolledCourses = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/my-courses', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || 'dummy-token'}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setEnrolledCourses(data.enrollments || []);
          const enrolledIds = new Set(data.enrollments?.map((e: any) => e.course.id) || []);
          setEnrolledCourseIds(enrolledIds);
        }
      }
    } catch (error) {
      console.error('Error fetching enrolled courses:', error);
      setEnrolledCourses([]);
    }
  };

  const enrollInCourse = async (courseId: number) => {
    if (enrolledCourseIds.has(courseId)) {
      alert('You are already enrolled in this course!');
      return;
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/courses/${courseId}/enroll`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || 'dummy-token'}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          fetchEnrolledCourses();
          setActiveTab('enrolled');
          alert('Successfully enrolled in the course!');
        } else {
          alert(data.message || 'Failed to enroll in course');
        }
      }
    } catch (error) {
      console.error('Error enrolling in course:', error);
      alert('Network error. Please try again.');
    }
  };

  const markContentComplete = (contentId: number, enrollmentId: number) => {
    const newCompleted = new Set(completedContent);
    if (newCompleted.has(contentId)) {
      newCompleted.delete(contentId);
    } else {
      newCompleted.add(contentId);
    }
    setCompletedContent(newCompleted);
    
    // Save to localStorage
    localStorage.setItem(`completed_content_${enrollmentId}`, JSON.stringify([...newCompleted]));
  };

  const calculateModuleProgress = (moduleContents: Content[]) => {
    if (!moduleContents || moduleContents.length === 0) return 0;
    const completedCount = moduleContents.filter(content => completedContent.has(content.id)).length;
    return Math.round((completedCount / moduleContents.length) * 100);
  };

  const calculateCourseProgress = (modules: Module[]) => {
    if (!modules || modules.length === 0) return 0;
    const allContent = modules.flatMap(m => m.contents || []);
    if (allContent.length === 0) return 0;
    const completedCount = allContent.filter(content => completedContent.has(content.id)).length;
    return Math.round((completedCount / allContent.length) * 100);
  };

  const filteredCourses = availableCourses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || course.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'all' || course.difficulty === selectedDifficulty;
    
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const categories = [...new Set(availableCourses.map(course => course.category))];
  const difficulties = ['Beginner', 'Intermediate', 'Advanced'];

  const toggleModuleExpansion = (moduleId: number) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleId)) {
      newExpanded.delete(moduleId);
    } else {
      newExpanded.add(moduleId);
    }
    setExpandedModules(newExpanded);
  };

  const toggleContentExpansion = (contentId: number) => {
    const newExpanded = new Set(expandedContent);
    if (newExpanded.has(contentId)) {
      newExpanded.delete(contentId);
    } else {
      newExpanded.add(contentId);
    }
    setExpandedContent(newExpanded);
  };

  const renderContent = (content: Content, enrollment?: Enrollment) => {
    const isExpanded = expandedContent.has(content.id);
    
    return (
      <div key={content.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-200">
        {/* Content Header - Always Visible */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3 flex-1">
              {content.type === 'video' && <Video className="w-5 h-5 text-red-500" />}
              {content.type === 'text' && <FileText className="w-5 h-5 text-blue-500" />}
              {content.type === 'test' && <Award className="w-5 h-5 text-green-500" />}
              {content.type === 'quiz' && <Target className="w-5 h-5 text-blue-500" />}
              {content.type === 'document' && <Download className="w-5 h-5 text-purple-500" />}
              {content.type === 'coding' && <Code className="w-5 h-5 text-orange-500" />}
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900">{content.title}</h4>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">
                    {content.type}
                  </Badge>
                  {content.duration && (
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {content.duration}min
                    </span>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {enrollment && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedContent(content);
                      setShowComments(true);
                    }}
                  >
                    <MessageCircle className="w-4 h-4" />
                  </Button>
                  <div 
                    className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50"
                    onClick={() => markContentComplete(content.id, enrollment.id)}
                  >
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                      completedContent.has(content.id) 
                        ? 'bg-green-500 border-green-500 text-white' 
                        : 'border-gray-300 hover:border-green-400'
                    }`}>
                      {completedContent.has(content.id) && <CheckCircle className="w-3 h-3" />}
                    </div>
                    <span className="text-sm text-gray-600">Mark Complete</span>
                  </div>
                </>
              )}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => toggleContentExpansion(content.id)}
                className="p-2"
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Content Body - Collapsible */}
        {isExpanded && (
          <div className="p-4">

            {content.type === 'text' && (
              <div className="bg-gray-50 rounded-lg p-4 mb-3">
                <p className="text-gray-700 text-sm leading-relaxed">{content.content}</p>
              </div>
            )}

            {content.type === 'video' && content.videoUrl && (
              <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-4 mb-3 border border-red-200">
                <div className="flex items-center gap-3 mb-3">
                  <Youtube className="w-8 h-8 text-red-600" />
                  <div>
                    <p className="text-sm font-medium text-red-900">Video Content</p>
                    <p className="text-xs text-red-700">Click to watch or view embedded</p>
                  </div>
                </div>
                
                {/* YouTube Thumbnail */}
                {content.videoUrl.includes('youtube.com') || content.videoUrl.includes('youtu.be') ? (
                  <div className="relative mb-3">
                    <img 
                      src={`https://img.youtube.com/vi/${getYouTubeVideoId(content.videoUrl)}/maxresdefault.jpg`}
                      alt="Video thumbnail"
                      className="w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => window.open(content.videoUrl, '_blank')}
                      onError={(e) => {
                        e.currentTarget.src = `https://img.youtube.com/vi/${getYouTubeVideoId(content.videoUrl)}/hqdefault.jpg`;
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="bg-red-600 rounded-full p-4 hover:bg-red-700 transition-colors cursor-pointer"
                           onClick={() => window.open(content.videoUrl, '_blank')}>
                        <Play className="w-8 h-8 text-white" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-100 rounded-lg p-4 mb-3 text-center">
                    <Video className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Video Preview Not Available</p>
                  </div>
                )}
                
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    className="bg-red-600 hover:bg-red-700 text-white flex-1"
                    onClick={() => window.open(content.videoUrl, '_blank')}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Watch Video
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="border-red-300 text-red-700 hover:bg-red-50"
                    onClick={() => navigator.clipboard.writeText(content.videoUrl)}
                  >
                    Copy Link
                  </Button>
                </div>
              </div>
            )}

            {(content.type === 'test' || content.type === 'quiz') && (
              <div className={`bg-gradient-to-br rounded-lg p-4 mb-3 border ${
                content.type === 'test' 
                  ? 'from-green-50 to-green-100 border-green-200' 
                  : 'from-blue-50 to-blue-100 border-blue-200'
              }`}>
                <div className="flex items-center gap-3 mb-3">
                  {content.type === 'test' ? (
                    <Award className="w-8 h-8 text-green-600" />
                  ) : (
                    <Target className="w-8 h-8 text-blue-600" />
                  )}
                  <div>
                    <p className={`text-sm font-medium ${
                      content.type === 'test' ? 'text-green-900' : 'text-blue-900'
                    }`}>
                      {content.type === 'test' ? 'Assessment Required' : 'Quick Quiz'}
                    </p>
                    <p className={`text-xs ${
                      content.type === 'test' ? 'text-green-700' : 'text-blue-700'
                    }`}>
                      {content.type === 'test' 
                        ? 'Complete this test to progress in the course'
                        : 'Test your knowledge with this quiz'
                      }
                    </p>
                  </div>
                </div>
                
                {content.content && (
                  <div className="bg-white/50 rounded p-3 mb-3">
                    <p className="text-sm text-gray-700">{content.content}</p>
                  </div>
                )}
                
                <Button 
                  size="sm" 
                  className={`w-full ${
                    content.type === 'test'
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-blue-600 hover:bg-blue-700'
                  } text-white`}
                  onClick={() => {
                    if (content.testId) {
                      // Navigate to the test page
                      window.location.href = `/student/test/${content.testId}`;
                    } else {
                      // Create a simple quiz/test for demonstration
                      const demoTestId = `demo_${content.type}_${content.id}`;
                      localStorage.setItem(`demo_test_${demoTestId}`, JSON.stringify({
                        id: demoTestId,
                        name: content.title,
                        description: content.content || `${content.type} for ${content.title}`,
                        type: content.type,
                        duration: content.duration || 10,
                        Sections: [{
                          id: 1,
                          name: 'Section 1',
                          duration: content.duration || 10,
                          MCQs: [
                            {
                              id: 1,
                              questionText: `Sample question for ${content.title}`,
                              optionA: 'Option A',
                              optionB: 'Option B', 
                              optionC: 'Option C',
                              optionD: 'Option D',
                              correctOptionLetter: 'A',
                              explanation: 'This is a sample question for demonstration.'
                            },
                            {
                              id: 2,
                              questionText: `Another question about ${content.title}`,
                              optionA: 'First choice',
                              optionB: 'Second choice',
                              optionC: 'Third choice', 
                              optionD: 'Fourth choice',
                              correctOptionLetter: 'B',
                              explanation: 'This demonstrates the quiz functionality.'
                            }
                          ]
                        }]
                      }));
                      window.location.href = `/student/test/${demoTestId}`;
                    }
                  }}
                >
                  <Play className="w-4 h-4 mr-2" />
                  {content.type === 'test' ? 'Start Assessment' : 'Take Quiz'}
                </Button>
              </div>
            )}

            {content.type === 'document' && (
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 mb-3 border border-purple-200">
                <div className="flex items-center gap-3 mb-3">
                  <Download className="w-8 h-8 text-purple-600" />
                  <div>
                    <p className="text-sm font-medium text-purple-900">Downloadable Resource</p>
                    <p className="text-xs text-purple-700">PDF, documents, or other materials</p>
                  </div>
                </div>
                
                {content.content && (
                  <div className="bg-white/50 rounded p-3 mb-3">
                    <p className="text-sm text-gray-700">{content.content}</p>
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="border-purple-300 text-purple-700 hover:bg-purple-50"
                    onClick={() => {
                      if (content.filePath) {
                        window.open(content.filePath, '_blank');
                      } else {
                        alert('Document not available for download');
                      }
                    }}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                  <Button 
                    size="sm" 
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                    onClick={() => {
                      if (content.filePath) {
                        window.open(content.filePath, '_blank');
                      } else {
                        alert('Document preview not available');
                      }
                    }}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Preview
                  </Button>
                </div>
              </div>
            )}

            {content.type === 'coding' && (
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 mb-3 border border-orange-200">
                <div className="flex items-center gap-3 mb-3">
                  <Code className="w-8 h-8 text-orange-600" />
                  <div>
                    <p className="text-sm font-medium text-orange-900">Coding Challenge</p>
                    <p className="text-xs text-orange-700">Practice your programming skills</p>
                  </div>
                </div>
                
                {content.content && (
                  <div className="bg-white/50 rounded p-3 mb-3">
                    <p className="text-sm text-gray-700">{content.content}</p>
                  </div>
                )}
                
                <Button 
                  size="sm" 
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                  onClick={() => {
                    const codingChallenge = {
                      id: `coding_${content.id}`,
                      title: content.title,
                      description: content.content || 'Complete this coding challenge',
                      type: 'coding'
                    };
                    localStorage.setItem(`coding_challenge_${content.id}`, JSON.stringify(codingChallenge));
                    window.location.href = `/coding-test/demo_${content.id}`;
                  }}
                >
                  <Code className="w-4 h-4 mr-2" />
                  Start Coding Challenge
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <StudentLayout>
      <UniversalAIChatbot />
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Enhanced Header */}
          <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 rounded-xl shadow-2xl p-8 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-white to-cyan-100 bg-clip-text text-transparent">
                    My Learning Journey
                  </h1>
                  <p className="text-cyan-100 text-xl mb-4">Discover courses, track progress, and achieve your goals</p>
                  <div className="flex items-center gap-2 text-cyan-200">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm">Last activity: {new Date().toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                    <Trophy className="w-8 h-8 text-yellow-300 mx-auto mb-2" />
                    <div className="text-3xl font-bold">{enrolledCourses.length}</div>
                    <div className="text-cyan-100 text-sm">Enrolled Courses</div>
                  </div>
                  <div className="text-center bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                    <Target className="w-8 h-8 text-cyan-300 mx-auto mb-2" />
                    <div className="text-3xl font-bold">{availableCourses.length}</div>
                    <div className="text-cyan-100 text-sm">Available Courses</div>
                  </div>
                  <div className="text-center bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                    <TrendingUp className="w-8 h-8 text-blue-300 mx-auto mb-2" />
                    <div className="text-3xl font-bold">
                      {enrolledCourses.length > 0 ? Math.round(enrolledCourses.reduce((acc, e) => acc + calculateCourseProgress(e.course.modules || []), 0) / enrolledCourses.length) : 0}%
                    </div>
                    <div className="text-cyan-100 text-sm">Avg Progress</div>
                  </div>
                  <div className="text-center bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                    <Zap className="w-8 h-8 text-green-300 mx-auto mb-2" />
                    <div className="text-3xl font-bold">{enrolledCourses.filter(e => calculateCourseProgress(e.course.modules || []) === 100).length}</div>
                    <div className="text-cyan-100 text-sm">Completed</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Navigation Tabs */}
          <div className="bg-white rounded-xl shadow-lg p-3 border border-gray-100">
            <div className="flex gap-3">
              <button
                onClick={() => setActiveTab('available')}
                className={`flex-1 py-5 px-8 rounded-xl font-bold transition-all duration-300 relative overflow-hidden ${
                  activeTab === 'available'
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-xl transform scale-105'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gradient-to-r hover:from-blue-50 hover:to-cyan-50 hover:shadow-lg'
                }`}
              >
                <div className="flex items-center justify-center gap-3">
                  <BookOpen className="w-6 h-6" />
                  <div>
                    <div className="text-lg">Explore Courses</div>
                    <div className={`text-xs ${activeTab === 'available' ? 'text-cyan-100' : 'text-gray-500'}`}>
                      Discover new learning opportunities
                    </div>
                  </div>
                  <Badge className={`ml-2 ${activeTab === 'available' ? 'bg-white/20 text-white' : 'bg-cyan-100 text-cyan-800'}`}>
                    {availableCourses.length}
                  </Badge>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('enrolled')}
                className={`flex-1 py-5 px-8 rounded-xl font-bold transition-all duration-300 relative overflow-hidden ${
                  activeTab === 'enrolled'
                    ? 'bg-gradient-to-r from-blue-700 to-blue-800 text-white shadow-xl transform scale-105'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 hover:shadow-lg'
                }`}
              >
                <div className="flex items-center justify-center gap-3">
                  <GraduationCap className="w-6 h-6" />
                  <div>
                    <div className="text-lg">My Learning</div>
                    <div className={`text-xs ${activeTab === 'enrolled' ? 'text-blue-100' : 'text-gray-500'}`}>
                      Continue your education journey
                    </div>
                  </div>
                  <Badge className={`ml-2 ${activeTab === 'enrolled' ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-800'}`}>
                    {enrolledCourses.length}
                  </Badge>
                </div>
              </button>
            </div>
          </div>

          {/* Available Courses Tab */}
          {activeTab === 'available' && (
            <div className="space-y-6">
              {/* Search and Filters */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <div className="flex items-center gap-4 mb-4">
                  <Filter className="w-5 h-5 text-gray-500" />
                  <h3 className="font-semibold text-gray-900">Find Your Perfect Course</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <Input
                        placeholder="Search by title, description, or skills..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 h-12 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="h-12 px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                  >
                    <option value="all">📚 All Categories</option>
                    {categories.map(category => (
                      <option key={category} value={category}>📖 {category}</option>
                    ))}
                  </select>
                  <select
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                    className="h-12 px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                  >
                    <option value="all">🎯 All Levels</option>
                    {difficulties.map(difficulty => (
                      <option key={difficulty} value={difficulty}>
                        {difficulty === 'Beginner' ? '🟢' : difficulty === 'Intermediate' ? '🟡' : '🔴'} {difficulty}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Courses Grid */}
              {loading ? (
                <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading courses...</p>
                </div>
              ) : filteredCourses.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredCourses.map((course) => (
                    <div key={course.id} className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-blue-200 transform hover:-translate-y-1">
                      {/* Course Header */}
                      <div className="h-2 bg-gradient-to-r from-blue-500 to-purple-600"></div>
                      
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="p-3 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                            <BookOpen className="w-6 h-6 text-blue-600" />
                          </div>
                          <div className="flex gap-2">
                            <Badge 
                              variant="secondary" 
                              className={`text-xs font-medium ${
                                course.difficulty === 'Beginner' ? 'bg-green-100 text-green-800' :
                                course.difficulty === 'Intermediate' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}
                            >
                              {course.difficulty}
                            </Badge>
                            <Badge variant="outline" className="text-xs border-blue-200 text-blue-700">
                              {course.category}
                            </Badge>
                          </div>
                        </div>
                        
                        <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-700 transition-colors">
                          {course.title}
                        </h3>
                        <p className="text-gray-600 text-sm mb-4 line-clamp-3 leading-relaxed">
                          {course.description}
                        </p>
                        
                        <div className="grid grid-cols-3 gap-4 mb-6 p-3 bg-gray-50 rounded-lg">
                          <div className="text-center">
                            <Clock className="w-4 h-4 text-blue-600 mx-auto mb-1" />
                            <div className="text-xs font-medium text-gray-900">{course.estimatedDuration}min</div>
                            <div className="text-xs text-gray-500">Duration</div>
                          </div>
                          <div className="text-center">
                            <BookOpen className="w-4 h-4 text-green-600 mx-auto mb-1" />
                            <div className="text-xs font-medium text-gray-900">{course.modules?.length || 0}</div>
                            <div className="text-xs text-gray-500">Modules</div>
                          </div>
                          <div className="text-center">
                            <Users className="w-4 h-4 text-purple-600 mx-auto mb-1" />
                            <div className="text-xs font-medium text-gray-900">0</div>
                            <div className="text-xs text-gray-500">Students</div>
                          </div>
                        </div>
                        
                        {enrolledCourseIds.has(course.id) ? (
                          <Button 
                            className="w-full bg-green-600 hover:bg-green-700 text-white py-3 font-semibold rounded-lg shadow-md cursor-default"
                            disabled
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Already Enrolled
                          </Button>
                        ) : (
                          <Button 
                            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                            onClick={() => enrollInCourse(course.id)}
                          >
                            <Star className="w-4 h-4 mr-2" />
                            Enroll
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                  <BookOpen className="w-20 h-20 text-gray-300 mx-auto mb-6" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">No courses found</h3>
                  <p className="text-gray-600">Try adjusting your search or filters</p>
                </div>
              )}
            </div>
          )}

          {/* Enrolled Courses Tab */}
          {activeTab === 'enrolled' && (
            <div className="space-y-6">
              {/* Learning Controls */}
              {enrolledCourses.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Settings className="w-5 h-5 text-gray-500" />
                      <h3 className="font-semibold text-gray-900">Learning Dashboard</h3>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                      >
                        {viewMode === 'grid' ? <List className="w-4 h-4" /> : <Grid className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as 'recent' | 'progress' | 'title')}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                    >
                      <option value="recent">📅 Recently Enrolled</option>
                      <option value="progress">📊 By Progress</option>
                      <option value="title">🔤 Alphabetical</option>
                    </select>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="incomplete"
                        checked={showOnlyIncomplete}
                        onChange={(e) => setShowOnlyIncomplete(e.target.checked)}
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                      />
                      <label htmlFor="incomplete" className="text-sm text-gray-700">Show only incomplete</label>
                    </div>
                    <div className="text-center p-2 bg-purple-50 rounded-lg">
                      <div className="text-lg font-bold text-purple-700">
                        {enrolledCourses.filter(e => calculateCourseProgress(e.course.modules || []) === 100).length}/{enrolledCourses.length}
                      </div>
                      <div className="text-xs text-purple-600">Completed</div>
                    </div>
                    <div className="text-center p-2 bg-blue-50 rounded-lg">
                      <div className="text-lg font-bold text-blue-700">
                        {enrolledCourses.reduce((total, e) => total + (e.course.modules?.reduce((moduleTotal, m) => moduleTotal + (m.contents?.length || 0), 0) || 0), 0)}
                      </div>
                      <div className="text-xs text-blue-600">Total Content</div>
                    </div>
                  </div>
                </div>
              )}
              
              {enrolledCourses.length > 0 ? (
                (() => {
                  let filteredEnrollments = [...enrolledCourses];
                  
                  if (showOnlyIncomplete) {
                    filteredEnrollments = filteredEnrollments.filter(e => calculateCourseProgress(e.course.modules || []) < 100);
                  }
                  
                  filteredEnrollments.sort((a, b) => {
                    switch (sortBy) {
                      case 'progress':
                        return calculateCourseProgress(b.course.modules || []) - calculateCourseProgress(a.course.modules || []);
                      case 'title':
                        return a.course.title.localeCompare(b.course.title);
                      case 'recent':
                      default:
                        return new Date(b.enrolledAt).getTime() - new Date(a.enrolledAt).getTime();
                    }
                  });
                  
                  return (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {filteredEnrollments.map((enrollment) => (
                        <div 
                          key={enrollment.id} 
                          className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 cursor-pointer group transform hover:-translate-y-1"
                          onClick={() => window.location.href = `/student/course/${enrollment.course.id}`}
                        >
                          {/* Course Progress Bar */}
                          <div className="h-2 bg-gray-200">
                            <div 
                              className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-500"
                              style={{ width: `${calculateCourseProgress(enrollment.course.modules || [])}%` }}
                            ></div>
                          </div>
                          
                          {/* Course Content */}
                          <div className="p-6">
                            <div className="flex items-start gap-4 mb-4">
                              <div className="p-3 bg-purple-50 rounded-lg">
                                <BookOpen className="w-8 h-8 text-purple-600" />
                              </div>
                              <div className="flex-1">
                                <h3 className="text-xl font-bold text-gray-900 mb-2">{enrollment.course.title}</h3>
                                <div className="flex gap-2 mb-3">
                                  <Badge className="bg-purple-100 text-purple-800">Enrolled</Badge>
                                  <Badge variant="outline">{enrollment.course.difficulty}</Badge>
                                  <Badge variant="secondary">{enrollment.course.category}</Badge>
                                </div>
                              </div>
                            </div>
                            
                            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                              {enrollment.course.description.replace(/<[^>]*>/g, '')}
                            </p>
                            
                            {/* Course Stats */}
                            <div className="grid grid-cols-3 gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
                              <div className="text-center">
                                <div className="text-sm font-medium text-gray-900">Enrolled: {new Date(enrollment.enrolledAt).toLocaleDateString()}</div>
                                <div className="text-xs text-gray-500">{enrollment.course.modules?.length || 0} modules</div>
                              </div>
                              <div className="text-center">
                                <div className="text-sm font-medium text-gray-900">{enrollment.course.estimatedDuration} min</div>
                                <div className="text-xs text-gray-500">Duration</div>
                              </div>
                              <div className="text-center">
                                <div className="text-2xl font-bold text-purple-600">
                                  {calculateCourseProgress(enrollment.course.modules || [])}%
                                </div>
                                <div className="text-xs text-gray-500">Progress</div>
                              </div>
                            </div>
                            
                            {/* Progress Bar */}
                            <div className="mb-4">
                              <div className="flex justify-between text-xs text-gray-500 mb-1">
                                <span>0%</span>
                                <span>100%</span>
                              </div>
                              <Progress value={calculateCourseProgress(enrollment.course.modules || [])} className="h-2" />
                            </div>
                            
                            {/* Action Button */}
                            <Button 
                              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-3 font-semibold"
                              onClick={(e) => {
                                e.stopPropagation();
                                window.location.href = `/student/course/${enrollment.course.id}`;
                              }}
                            >
                              <Play className="w-4 h-4 mr-2" />
                              Continue Learning
                            </Button>
                            
                            {/* Footer Info */}
                            <div className="text-center text-sm text-gray-500 mt-3">
                              <div>Click to access course content</div>
                              <div>Last accessed: Today</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()
              ) : (
                <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl shadow-sm p-12 text-center border border-purple-100">
                  <div className="bg-gradient-to-br from-purple-100 to-blue-100 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                    <GraduationCap className="w-12 h-12 text-purple-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">Start Your Learning Adventure!</h3>
                  <p className="text-gray-600 mb-8 max-w-md mx-auto leading-relaxed">
                    You haven't enrolled in any courses yet. Discover amazing learning opportunities and begin your educational journey today.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button 
                      onClick={() => setActiveTab('available')} 
                      className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-4 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                    >
                      <BookOpen className="w-5 h-5 mr-2" />
                      Explore Courses
                    </Button>
                    <Button 
                      variant="outline"
                      className="border-purple-300 text-purple-700 hover:bg-purple-50 px-8 py-4 text-lg font-semibold"
                    >
                      <Heart className="w-5 h-5 mr-2" />
                      View Recommendations
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Comments Modal */}
          {showComments && selectedContent && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold text-gray-900">Discussion: {selectedContent.title}</h3>
                    <Button variant="outline" onClick={() => setShowComments(false)}>
                      Close
                    </Button>
                  </div>
                </div>
                
                <div className="p-6 max-h-96 overflow-y-auto">
                  <div className="space-y-4 mb-6">
                    <div className="text-center py-8 text-gray-500">
                      <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p>No comments yet. Be the first to start the discussion!</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <Textarea
                      placeholder="Ask a question or share your thoughts about this content..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      rows={4}
                    />
                    <Button 
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                      disabled={!newComment.trim()}
                    >
                      Post Comment
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </StudentLayout>
  );
};

export default StudentCourses;