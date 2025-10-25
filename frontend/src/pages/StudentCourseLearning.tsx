import React, { useState, useEffect } from 'react';
import StudentLayout from '../components/StudentLayout';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { BookOpen, Play, FileText, Video, Clock, CheckCircle, Award, ChevronDown, ChevronUp, ArrowLeft, ArrowRight } from 'lucide-react';
import { useParams } from 'react-router-dom';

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
}

const StudentCourseLearning: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentContent, setCurrentContent] = useState<Content | null>(null);
  const [completedContent, setCompletedContent] = useState<Set<number>>(new Set());
  const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set());

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      setLoading(true);
      // Get enrolled courses with full course data
      const response = await fetch('http://localhost:5000/api/my-courses', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || 'dummy-token'}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          const enrollment = data.enrollments?.find((e: any) => e.course.id === parseInt(courseId || '0'));
          if (enrollment) {
            setCourse(enrollment.course);
            // Auto-expand first module and select first content
            if (enrollment.course.modules?.length > 0) {
              setExpandedModules(new Set([enrollment.course.modules[0].id]));
              if (enrollment.course.modules[0].contents?.length > 0) {
                setCurrentContent(enrollment.course.modules[0].contents[0]);
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Error fetching course:', error);
    } finally {
      setLoading(false);
    }
  };

  const markContentComplete = (contentId: number) => {
    const newCompleted = new Set(completedContent);
    if (newCompleted.has(contentId)) {
      newCompleted.delete(contentId);
    } else {
      newCompleted.add(contentId);
    }
    setCompletedContent(newCompleted);
    localStorage.setItem(`completed_content_course_${courseId}`, JSON.stringify([...newCompleted]));
  };

  const calculateProgress = () => {
    if (!course) return 0;
    const allContent = course.modules.flatMap(m => m.contents || []);
    if (allContent.length === 0) return 0;
    return Math.round((completedContent.size / allContent.length) * 100);
  };

  const toggleModuleExpansion = (moduleId: number) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleId)) {
      newExpanded.delete(moduleId);
    } else {
      newExpanded.add(moduleId);
    }
    setExpandedModules(newExpanded);
  };

  const renderContentViewer = () => {
    if (!currentContent) {
      return (
        <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg">
          <div className="text-center">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Select a lesson to start learning</p>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {/* Content Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {currentContent.type === 'video' && <Video className="w-6 h-6 text-red-500" />}
              {currentContent.type === 'text' && <FileText className="w-6 h-6 text-blue-500" />}
              {currentContent.type === 'test' && <Award className="w-6 h-6 text-green-500" />}
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{currentContent.title}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline">{currentContent.type}</Badge>
                  <span className="text-sm text-gray-500 flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {currentContent.duration} min
                  </span>
                </div>
              </div>
            </div>
            <Button
              onClick={() => markContentComplete(currentContent.id)}
              className={`${
                completedContent.has(currentContent.id)
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-blue-600 hover:bg-blue-700'
              } text-white`}
            >
              {completedContent.has(currentContent.id) ? (
                <><CheckCircle className="w-4 h-4 mr-2" /> Completed</>
              ) : (
                <>Mark Complete</>
              )}
            </Button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {currentContent.type === 'text' && (
            <div className="prose max-w-none">
              <div dangerouslySetInnerHTML={{ __html: currentContent.content }} />
            </div>
          )}

          {currentContent.type === 'video' && currentContent.videoUrl && (
            <div className="space-y-4">
              <div className="aspect-video bg-black rounded-lg overflow-hidden">
                <iframe
                  src={currentContent.videoUrl.replace('watch?v=', 'embed/')}
                  className="w-full h-full"
                  allowFullScreen
                  title={currentContent.title}
                />
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-700">{currentContent.content}</p>
              </div>
            </div>
          )}

          {currentContent.type === 'test' && (
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border border-green-200">
              <div className="text-center">
                <Award className="w-16 h-16 text-green-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-green-900 mb-2">Assessment Ready</h3>
                <p className="text-green-700 mb-6">{currentContent.content}</p>
                <Button className="bg-green-600 hover:bg-green-700 text-white">
                  <Play className="w-4 h-4 mr-2" />
                  Start Assessment
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <StudentLayout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading course...</p>
          </div>
        </div>
      </StudentLayout>
    );
  }

  if (!course) {
    return (
      <StudentLayout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <BookOpen className="w-20 h-20 text-gray-300 mx-auto mb-6" />
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Course not found</h3>
            <Button onClick={() => window.location.href = '/student/courses'}>Go Back to Courses</Button>
          </div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="min-h-screen bg-gray-50">
        {/* Course Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  onClick={() => window.history.back()}
                  className="bg-white/10 border-white/30 text-white hover:bg-white/20 hover:border-white/50 backdrop-blur-sm"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Courses
                </Button>
                <div>
                  <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
                  <div className="flex items-center gap-4 text-blue-100">
                    <span>{course.difficulty}</span>
                    <span>•</span>
                    <span>{course.category}</span>
                    <span>•</span>
                    <span>{course.estimatedDuration} min</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold mb-1">{calculateProgress()}%</div>
                <div className="text-blue-100 text-sm">Complete</div>
                <div className="w-32 mt-2">
                  <Progress value={calculateProgress()} className="h-2 bg-white/20" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar - Course Navigation */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 sticky top-6">
                <div className="p-4 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-900">Course Content</h3>
                </div>
                <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
                  {course.modules.map((module, moduleIndex) => (
                    <div key={module.id} className="space-y-2">
                      <button
                        onClick={() => toggleModuleExpansion(module.id)}
                        className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <span className="bg-purple-600 text-white text-xs px-2 py-1 rounded-full">
                            {moduleIndex + 1}
                          </span>
                          <span className="font-medium text-gray-900 text-sm">{module.title}</span>
                        </div>
                        {expandedModules.has(module.id) ? 
                          <ChevronUp className="w-4 h-4" /> : 
                          <ChevronDown className="w-4 h-4" />
                        }
                      </button>
                      
                      {expandedModules.has(module.id) && (
                        <div className="ml-4 space-y-1">
                          {module.contents?.map((content, contentIndex) => (
                            <button
                              key={content.id}
                              onClick={() => setCurrentContent(content)}
                              className={`w-full flex items-center gap-2 p-2 rounded text-sm transition-colors ${
                                currentContent?.id === content.id
                                  ? 'bg-blue-100 text-blue-900'
                                  : 'hover:bg-gray-100 text-gray-700'
                              }`}
                            >
                              <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                                completedContent.has(content.id)
                                  ? 'bg-green-500 border-green-500 text-white'
                                  : 'border-gray-300'
                              }`}>
                                {completedContent.has(content.id) && <CheckCircle className="w-3 h-3" />}
                              </div>
                              <span className="flex-1 text-left">{content.title}</span>
                              <span className="text-xs text-gray-500">{content.duration}m</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="lg:col-span-3">
              {renderContentViewer()}
            </div>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
};

export default StudentCourseLearning;