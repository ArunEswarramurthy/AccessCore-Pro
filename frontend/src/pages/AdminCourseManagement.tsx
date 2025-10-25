import React, { useState, useEffect } from 'react';
import AdminLayout from '../components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import RichTextEditor from '../components/course/RichTextEditor';
import FileUpload from '../components/course/FileUpload';
import QuizBuilder from '../components/course/QuizBuilder';
import { Plus, BookOpen, Users, BarChart3, Play, FileText, Video, Edit, Trash2, Upload, Youtube, Settings, Eye, EyeOff, Calendar, Clock, Star, TrendingUp, Award, Target, Code, Download, Search, Filter, ChevronDown, ChevronUp, Copy, ExternalLink, Image, GripVertical, Certificate, UserCheck, X, Mail, Phone, MapPin } from 'lucide-react';

interface Course {
  id: number;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  language: string;
  isPublished: boolean;
  estimatedDuration: number;
  modules: Module[];
}

interface Module {
  id: number;
  title: string;
  description: string;
  orderIndex: number;
  contents: Content[];
}

interface Content {
  id: number;
  title: string;
  type: string;
  content: string;
  videoUrl: string;
  orderIndex: number;
  duration: number;
}

const AdminCourseManagement: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showModuleForm, setShowModuleForm] = useState(false);
  const [showContentForm, setShowContentForm] = useState(false);
  const [createStep, setCreateStep] = useState(1); // 1: Course Info, 2: Modules, 3: Content
  const [tempModules, setTempModules] = useState<any[]>([]);
  const [tempContents, setTempContents] = useState<{[moduleId: string]: any[]}>({});
  const [editingModule, setEditingModule] = useState<any>(null);
  const [editingContent, setEditingContent] = useState<any>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [expandedCourses, setExpandedCourses] = useState<Set<number>>(new Set());
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showEnrollments, setShowEnrollments] = useState(false);
  const [selectedCourseEnrollments, setSelectedCourseEnrollments] = useState<any>(null);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);

  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    category: '',
    difficulty: 'Beginner',
    language: 'English',
    estimatedDuration: '',
    prerequisites: '',
    thumbnail: null as File | null,
    enrollmentType: 'free',
    enrollmentLimit: '',
    certificateEnabled: true,
    completionCriteria: 100
  });
  
  const resetCreateForm = () => {
    setCourseForm({
      title: '',
      description: '',
      category: '',
      difficulty: 'Beginner',
      language: 'English',
      estimatedDuration: '',
      prerequisites: '',
      thumbnail: null,
      enrollmentType: 'free',
      enrollmentLimit: '',
      certificateEnabled: true,
      completionCriteria: 100
    });
    setTempModules([]);
    setTempContents({});
    setCreateStep(1);
    setErrors({});
  };
  const [errors, setErrors] = useState<{[key: string]: string}>({});

  const [moduleForm, setModuleForm] = useState({
    title: '',
    description: '',
    orderIndex: ''
  });

  const [contentForm, setContentForm] = useState({
    title: '',
    type: 'text',
    content: '',
    videoUrl: '',
    orderIndex: '',
    duration: ''
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/admin/courses', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || 'dummy-token'}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const data = await response.json();
          if (data.success) {
            setCourses(data.courses || []);
          } else {
            console.error('API returned error:', data.message);
            setCourses([]);
          }
        } else {
          console.error('Expected JSON response but got:', contentType);
          setCourses([]);
        }
      } else {
        console.error('HTTP error:', response.status, response.statusText);
        setCourses([]);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const validateCourseForm = () => {
    const newErrors: {[key: string]: string} = {};
    
    if (!courseForm.title.trim()) {
      newErrors.title = 'Course title is required';
    } else if (courseForm.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    } else if (courseForm.title.trim().length > 255) {
      newErrors.title = 'Title must be less than 255 characters';
    }
    
    if (!courseForm.description.trim()) {
      newErrors.description = 'Course description is required';
    } else if (courseForm.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    } else if (courseForm.description.trim().length > 2000) {
      newErrors.description = 'Description must be less than 2000 characters';
    }
    
    if (!courseForm.category.trim()) {
      newErrors.category = 'Category is required';
    } else if (courseForm.category.trim().length < 2) {
      newErrors.category = 'Category must be at least 2 characters';
    }
    
    if (!courseForm.estimatedDuration || parseInt(courseForm.estimatedDuration) <= 0) {
      newErrors.estimatedDuration = 'Duration must be greater than 0';
    } else if (parseInt(courseForm.estimatedDuration) > 10000) {
      newErrors.estimatedDuration = 'Duration must be less than 10000 minutes';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateCourseForm()) {
      return;
    }
    
    try {
      const url = selectedCourse 
        ? `http://localhost:5000/api/admin/courses/${selectedCourse.id}`
        : 'http://localhost:5000/api/admin/courses';
      
      const method = selectedCourse ? 'PUT' : 'POST';
      
      // Prepare course data with modules and content
      const courseData = {
        ...courseForm,
        estimatedDuration: parseInt(courseForm.estimatedDuration) || 0,
        modules: tempModules.map(module => ({
          ...module,
          contents: tempContents[module.id] || []
        }))
      };
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || 'dummy-token'}`
        },
        body: JSON.stringify(courseData)
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          fetchCourses();
          setShowCreateForm(false);
          setSelectedCourse(null);
          resetCreateForm();
          alert(`✅ Course ${selectedCourse ? 'updated' : 'created'} successfully with ${tempModules.length} modules and ${Object.values(tempContents).flat().length} content items!`);
        } else {
          alert('❌ Error: ' + (data.message || 'Failed to save course'));
          if (data.message && data.message.includes('Validation error')) {
            setErrors({ general: data.message });
          }
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        alert(`❌ HTTP Error: ${response.status} - ${errorData.message || response.statusText}`);
      }
    } catch (error) {
      console.error('Error saving course:', error);
      alert('❌ Network error: Please check your connection');
      setErrors({ general: 'Network error occurred' });
    }
  };

  const deleteCourse = async (courseId: number) => {
    try {
      const response = await fetch(`http://localhost:5000/api/admin/courses/${courseId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || 'dummy-token'}`
        }
      });

      if (response.ok) {
        fetchCourses();
        alert('✅ Course deleted successfully!');
      } else {
        alert('❌ Failed to delete course');
      }
    } catch (error) {
      console.error('Error deleting course:', error);
      alert('❌ Network error');
    }
  };

  const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;

    try {
      const response = await fetch(`http://localhost:5000/api/admin/courses/${selectedCourse.id}/modules`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || 'dummy-token'}`
        },
        body: JSON.stringify({
          ...moduleForm,
          orderIndex: parseInt(moduleForm.orderIndex) || 0
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          fetchCourses();
          setShowModuleForm(false);
          setModuleForm({ title: '', description: '', orderIndex: '' });
        }
      }
    } catch (error) {
      console.error('Error adding module:', error);
    }
  };

  const handleAddContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedModule) return;

    try {
      const response = await fetch(`http://localhost:5000/api/admin/modules/${selectedModule.id}/content`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || 'dummy-token'}`
        },
        body: JSON.stringify({
          ...contentForm,
          orderIndex: parseInt(contentForm.orderIndex) || 0,
          duration: parseInt(contentForm.duration) || 0
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          fetchCourses();
          setShowContentForm(false);
          setContentForm({
            title: '',
            type: 'text',
            content: '',
            videoUrl: '',
            orderIndex: '',
            duration: ''
          });
        }
      }
    } catch (error) {
      console.error('Error adding content:', error);
    }
  };

  const togglePublishCourse = async (courseId: number, isPublished: boolean) => {
    try {
      const response = await fetch(`http://localhost:5000/api/admin/courses/${courseId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || 'dummy-token'}`
        },
        body: JSON.stringify({ 
          isPublished: !isPublished,
          publishDate: !isPublished ? new Date().toISOString() : null
        })
      });

      if (response.ok) {
        fetchCourses();
        alert(`✅ Course ${!isPublished ? 'published' : 'unpublished'} successfully!`);
      } else {
        alert('❌ Failed to update course status');
      }
    } catch (error) {
      console.error('Error updating course:', error);
      alert('❌ Network error');
    }
  };

  const fetchCourseEnrollments = async (courseId: number, courseTitle: string) => {
    try {
      setLoadingEnrollments(true);
      const response = await fetch(`http://localhost:5000/api/admin/courses/${courseId}/enrollments`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || 'dummy-token'}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setEnrollments(data.enrollments || []);
          setSelectedCourseEnrollments({ id: courseId, title: courseTitle });
          setShowEnrollments(true);
        } else {
          alert('❌ Failed to fetch enrollments');
        }
      } else {
        alert('❌ Failed to fetch enrollments');
      }
    } catch (error) {
      console.error('Error fetching enrollments:', error);
      alert('❌ Network error');
    } finally {
      setLoadingEnrollments(false);
    }
  };

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Enhanced Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-700 rounded-xl shadow-lg p-8 text-white">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-4xl font-bold mb-2">Course Management Hub</h1>
                <p className="text-blue-100 text-lg">Create, manage, and track your educational content</p>
                <div className="flex items-center gap-6 mt-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{courses.length}</div>
                    <div className="text-blue-100 text-sm">Total Courses</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{courses.filter(c => c.isPublished).length}</div>
                    <div className="text-blue-100 text-sm">Published</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{courses.filter(c => !c.isPublished).length}</div>
                    <div className="text-blue-100 text-sm">Drafts</div>
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <Button 
                  onClick={() => {
                    setShowCreateForm(true);
                    resetCreateForm();
                  }} 
                  className="bg-white text-blue-600 hover:bg-blue-50 px-6 py-3 rounded-lg shadow-md font-semibold"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Create New Course
                </Button>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-4 mb-4">
              <Filter className="w-5 h-5 text-gray-500" />
              <h3 className="font-semibold text-gray-900">Filter & Search Courses</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    placeholder="Search courses by title, description, or category..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 h-12 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
              </div>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="h-12 px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="all">📚 All Categories</option>
                {[...new Set(courses.map(c => c.category))].map(category => (
                  <option key={category} value={category}>📖 {category}</option>
                ))}
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="h-12 px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="all">🎯 All Status</option>
                <option value="published">✅ Published</option>
                <option value="draft">📝 Draft</option>
              </select>
            </div>
          </div>

          {/* Create Course Form */}
          {showCreateForm && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {selectedCourse ? `Edit: ${selectedCourse.title}` : 'Create New Course'}
                  </h2>
                  {!selectedCourse && (
                    <div className="flex items-center gap-2 mt-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        createStep >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                      }`}>1</div>
                      <div className={`h-1 w-12 ${
                        createStep >= 2 ? 'bg-blue-600' : 'bg-gray-200'
                      }`}></div>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        createStep >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                      }`}>2</div>
                      <div className={`h-1 w-12 ${
                        createStep >= 3 ? 'bg-blue-600' : 'bg-gray-200'
                      }`}></div>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        createStep >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                      }`}>3</div>
                      <div className="ml-4 text-sm text-gray-600">
                        Step {createStep}: {createStep === 1 ? 'Course Info' : createStep === 2 ? 'Add Modules' : 'Add Content'}
                      </div>
                    </div>
                  )}
                </div>
                <Button variant="outline" onClick={() => {
                  setShowCreateForm(false);
                  setSelectedCourse(null);
                  resetCreateForm();
                }}>
                  Cancel
                </Button>
              </div>
              
              {/* Course Information Form */}
              {selectedCourse ? (
                <div>
                  <div className="bg-yellow-50 rounded-lg p-4 mb-6">
                    <h3 className="font-semibold text-yellow-900 mb-2">Edit Course: {selectedCourse.title}</h3>
                    <p className="text-yellow-700 text-sm">Update course details, modules, and content</p>
                  </div>
                  <form onSubmit={handleCreateCourse} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Course Title *</label>
                    <Input
                      placeholder="Enter course title"
                      value={courseForm.title}
                      onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
                      required
                      className={`w-full ${errors.title ? 'border-red-500' : ''}`}
                    />
                    {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                    <Input
                      placeholder="e.g., Programming, Design, Business"
                      value={courseForm.category}
                      onChange={(e) => setCourseForm({...courseForm, category: e.target.value})}
                      className={`w-full ${errors.category ? 'border-red-500' : ''}`}
                    />
                    {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                  <RichTextEditor
                    value={courseForm.description}
                    onChange={(value) => setCourseForm({...courseForm, description: value})}
                    placeholder="Describe what students will learn in this course"
                  />
                  {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                </div>



                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Prerequisites (Optional)</label>
                  <Textarea
                    placeholder="List any prerequisites for this course"
                    value={courseForm.prerequisites}
                    onChange={(e) => setCourseForm({...courseForm, prerequisites: e.target.value})}
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty Level</label>
                    <select 
                      value={courseForm.difficulty} 
                      onChange={(e) => setCourseForm({...courseForm, difficulty: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
                    <Input
                      placeholder="English"
                      value={courseForm.language}
                      onChange={(e) => setCourseForm({...courseForm, language: e.target.value})}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Duration (minutes) *</label>
                    <Input
                      type="number"
                      placeholder="120"
                      min="1"
                      value={courseForm.estimatedDuration}
                      onChange={(e) => setCourseForm({...courseForm, estimatedDuration: e.target.value})}
                      className={`w-full ${errors.estimatedDuration ? 'border-red-500' : ''}`}
                    />
                    {errors.estimatedDuration && <p className="text-red-500 text-xs mt-1">{errors.estimatedDuration}</p>}
                  </div>
                </div>

                {/* Enrollment Settings */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-4">Enrollment Settings</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Enrollment Type</label>
                      <select
                        value={courseForm.enrollmentType}
                        onChange={(e) => setCourseForm({...courseForm, enrollmentType: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      >
                        <option value="free">Free</option>
                        <option value="paid">Paid</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Enrollment Limit</label>
                      <Input
                        type="number"
                        placeholder="Unlimited"
                        value={courseForm.enrollmentLimit}
                        onChange={(e) => setCourseForm({...courseForm, enrollmentLimit: e.target.value})}
                      />
                    </div>

                  </div>

                </div>

                <div className="flex gap-4">
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2">
                    Update Course Info
                  </Button>
                  <Button type="button" variant="outline" onClick={() => {
                    setShowCreateForm(false);
                    resetCreateForm();
                  }}>
                    Cancel
                  </Button>
                </div>
                  </form>
                  
                  {/* Edit Modules Section */}
                  <div className="mt-8 space-y-6">
                    <div className="bg-blue-50 rounded-lg p-4">
                      <h3 className="font-semibold text-blue-900 mb-2">Manage Modules</h3>
                      <p className="text-blue-700 text-sm">Edit existing modules or add new ones</p>
                    </div>
                    
                    {/* Module Creation Form */}
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                      <h4 className="font-medium text-gray-900 mb-4">Add New Module</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <Input
                          placeholder="Module title"
                          value={moduleForm.title}
                          onChange={(e) => setModuleForm({...moduleForm, title: e.target.value})}
                        />
                        <Input
                          type="number"
                          placeholder="Order (1, 2, 3...)"
                          value={moduleForm.orderIndex}
                          onChange={(e) => setModuleForm({...moduleForm, orderIndex: e.target.value})}
                        />
                      </div>
                      <Textarea
                        placeholder="Module description"
                        value={moduleForm.description}
                        onChange={(e) => setModuleForm({...moduleForm, description: e.target.value})}
                        rows={3}
                        className="mb-4"
                      />
                      <Button 
                        onClick={() => {
                          if (moduleForm.title.trim()) {
                            const newModule = {
                              id: `temp_${Date.now()}`,
                              title: moduleForm.title,
                              description: moduleForm.description,
                              orderIndex: parseInt(moduleForm.orderIndex) || tempModules.length + 1,
                              contents: []
                            };
                            setTempModules([...tempModules, newModule]);
                            setModuleForm({ title: '', description: '', orderIndex: '' });
                          }
                        }}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Module
                      </Button>
                    </div>
                    
                    {/* Existing Modules List */}
                    {tempModules.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="font-medium text-gray-900">Course Modules ({tempModules.length})</h4>
                        {tempModules.sort((a, b) => a.orderIndex - b.orderIndex).map((module, index) => (
                          <div key={module.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                            <div className="flex justify-between items-start mb-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                                    Module {index + 1}
                                  </span>
                                  <h5 className="font-semibold text-gray-900">{module.title}</h5>
                                </div>
                                <p className="text-gray-600 text-sm mb-2">{module.description}</p>
                                <p className="text-xs text-gray-500">
                                  {tempContents[module.id]?.length || 0} content items
                                </p>
                              </div>
                              <div className="flex gap-2">
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => {
                                    setEditingModule(module);
                                    setModuleForm({
                                      title: module.title,
                                      description: module.description,
                                      orderIndex: module.orderIndex.toString()
                                    });
                                  }}
                                >
                                  <Edit className="w-4 h-4 mr-1" />
                                  Edit
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => {
                                    setSelectedModule(module);
                                    setShowContentForm(true);
                                  }}
                                >
                                  <Plus className="w-4 h-4 mr-1" />
                                  Add Content
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => {
                                    setTempModules(tempModules.filter(m => m.id !== module.id));
                                    const newContents = {...tempContents};
                                    delete newContents[module.id];
                                    setTempContents(newContents);
                                  }}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                            
                            {/* Content Items */}
                            {tempContents[module.id] && tempContents[module.id].length > 0 && (
                              <div className="space-y-2 mt-4">
                                <h6 className="font-medium text-gray-700 text-sm">Content Items:</h6>
                                {tempContents[module.id].map((content: any, contentIndex: number) => (
                                  <div key={content.id} className="flex items-center justify-between p-3 bg-white rounded border">
                                    <div className="flex items-center gap-3">
                                      <span className="text-xs text-gray-500">#{contentIndex + 1}</span>
                                      {content.type === 'video' && <Video className="w-4 h-4 text-red-500" />}
                                      {content.type === 'text' && <FileText className="w-4 h-4 text-blue-500" />}
                                      {content.type === 'test' && <Award className="w-4 h-4 text-green-500" />}
                                      {content.type === 'quiz' && <Target className="w-4 h-4 text-blue-500" />}
                                      {content.type === 'document' && <Upload className="w-4 h-4 text-purple-500" />}
                                      {content.type === 'coding' && <Code className="w-4 h-4 text-orange-500" />}
                                      <div>
                                        <span className="text-sm font-medium text-gray-900">{content.title}</span>
                                        <div className="flex items-center gap-2 mt-1">
                                          <Badge variant="outline" className="text-xs">
                                            {content.type}
                                          </Badge>
                                          {content.duration > 0 && (
                                            <span className="text-xs text-gray-500">{content.duration}min</span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                    <div className="flex gap-1">
                                      <Button 
                                        variant="outline" 
                                        size="sm"
                                        onClick={() => {
                                          setEditingContent(content);
                                          setSelectedModule(module);
                                          setContentForm({
                                            title: content.title,
                                            type: content.type,
                                            content: content.content || '',
                                            videoUrl: content.videoUrl || '',
                                            orderIndex: content.orderIndex.toString(),
                                            duration: content.duration.toString()
                                          });
                                        }}
                                      >
                                        <Edit className="w-3 h-3" />
                                      </Button>
                                      <Button 
                                        variant="outline" 
                                        size="sm"
                                        onClick={() => {
                                          const newContents = {...tempContents};
                                          newContents[module.id] = tempContents[module.id].filter((c: any) => c.id !== content.id);
                                          setTempContents(newContents);
                                        }}
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </Button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Edit Module Form */}
                    {editingModule && (
                      <div className="bg-orange-50 rounded-lg p-4 mb-6 border-2 border-dashed border-orange-300">
                        <h5 className="font-medium text-orange-900 mb-4">Edit Module: {editingModule.title}</h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <Input
                            placeholder="Module title"
                            value={moduleForm.title}
                            onChange={(e) => setModuleForm({...moduleForm, title: e.target.value})}
                          />
                          <Input
                            type="number"
                            placeholder="Order (1, 2, 3...)"
                            value={moduleForm.orderIndex}
                            onChange={(e) => setModuleForm({...moduleForm, orderIndex: e.target.value})}
                          />
                        </div>
                        <Textarea
                          placeholder="Module description"
                          value={moduleForm.description}
                          onChange={(e) => setModuleForm({...moduleForm, description: e.target.value})}
                          rows={3}
                          className="mb-4"
                        />
                        <div className="flex gap-3">
                          <Button 
                            onClick={() => {
                              if (moduleForm.title.trim()) {
                                const updatedModules = tempModules.map(m => 
                                  m.id === editingModule.id 
                                    ? {
                                        ...m,
                                        title: moduleForm.title,
                                        description: moduleForm.description,
                                        orderIndex: parseInt(moduleForm.orderIndex) || m.orderIndex
                                      }
                                    : m
                                );
                                setTempModules(updatedModules);
                                setEditingModule(null);
                                setModuleForm({ title: '', description: '', orderIndex: '' });
                              }
                            }}
                            className="bg-orange-600 hover:bg-orange-700 text-white"
                          >
                            Save Changes
                          </Button>
                          <Button 
                            variant="outline"
                            onClick={() => {
                              setEditingModule(null);
                              setModuleForm({ title: '', description: '', orderIndex: '' });
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                    
                    {/* Edit Content Form */}
                    {editingContent && selectedModule && (
                      <div className="border-2 border-dashed border-orange-300 rounded-lg p-6 bg-orange-50">
                        <h4 className="font-medium text-orange-900 mb-4">
                          Edit Content: {editingContent.title}
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <Input
                            placeholder="Content title"
                            value={contentForm.title}
                            onChange={(e) => setContentForm({...contentForm, title: e.target.value})}
                          />
                          <select 
                            value={contentForm.type} 
                            onChange={(e) => setContentForm({...contentForm, type: e.target.value})}
                            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                          >
                            <option value="text">📝 Text Content</option>
                            <option value="video">🎥 Video</option>
                            <option value="document">📄 Document</option>
                            <option value="quiz">🧠 Quiz</option>
                            <option value="test">🏆 Test</option>
                            <option value="coding">💻 Coding Challenge</option>
                          </select>
                        </div>
                        
                        {contentForm.type === 'text' && (
                          <Textarea
                            placeholder="Enter your text content here..."
                            value={contentForm.content}
                            onChange={(e) => setContentForm({...contentForm, content: e.target.value})}
                            rows={4}
                            className="mb-4"
                          />
                        )}
                        
                        {contentForm.type === 'video' && (
                          <Input
                            placeholder="https://www.youtube.com/watch?v=..."
                            value={contentForm.videoUrl}
                            onChange={(e) => setContentForm({...contentForm, videoUrl: e.target.value})}
                            className="mb-4"
                          />
                        )}
                        
                        {(contentForm.type === 'quiz' || contentForm.type === 'test' || contentForm.type === 'coding' || contentForm.type === 'document') && (
                          <Textarea
                            placeholder={`Enter ${contentForm.type} description...`}
                            value={contentForm.content}
                            onChange={(e) => setContentForm({...contentForm, content: e.target.value})}
                            rows={3}
                            className="mb-4"
                          />
                        )}
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <Input
                            type="number"
                            placeholder="Order index"
                            value={contentForm.orderIndex}
                            onChange={(e) => setContentForm({...contentForm, orderIndex: e.target.value})}
                          />
                          <Input
                            type="number"
                            placeholder="Duration (minutes)"
                            value={contentForm.duration}
                            onChange={(e) => setContentForm({...contentForm, duration: e.target.value})}
                          />
                        </div>
                        
                        <div className="flex gap-3">
                          <Button 
                            onClick={() => {
                              if (contentForm.title.trim() && selectedModule && editingContent) {
                                const updatedContent = {
                                  ...editingContent,
                                  title: contentForm.title,
                                  type: contentForm.type,
                                  content: contentForm.content,
                                  videoUrl: contentForm.videoUrl,
                                  orderIndex: parseInt(contentForm.orderIndex) || editingContent.orderIndex,
                                  duration: parseInt(contentForm.duration) || 0
                                };
                                const newContents = {...tempContents};
                                newContents[selectedModule.id] = tempContents[selectedModule.id].map((c: any) => 
                                  c.id === editingContent.id ? updatedContent : c
                                );
                                setTempContents(newContents);
                                setEditingContent(null);
                                setSelectedModule(null);
                                setContentForm({
                                  title: '',
                                  type: 'text',
                                  content: '',
                                  videoUrl: '',
                                  orderIndex: '',
                                  duration: ''
                                });
                              }
                            }}
                            className="bg-orange-600 hover:bg-orange-700 text-white"
                          >
                            Save Changes
                          </Button>
                          <Button 
                            variant="outline"
                            onClick={() => {
                              setEditingContent(null);
                              setSelectedModule(null);
                              setContentForm({
                                title: '',
                                type: 'text',
                                content: '',
                                videoUrl: '',
                                orderIndex: '',
                                duration: ''
                              });
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                    
                    {/* Content Creation Form */}
                    {showContentForm && selectedModule && !editingContent && (
                      <div className="border-2 border-dashed border-purple-300 rounded-lg p-6 bg-purple-50">
                        <h4 className="font-medium text-purple-900 mb-4">
                          Add Content to: {selectedModule.title}
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <Input
                            placeholder="Content title"
                            value={contentForm.title}
                            onChange={(e) => setContentForm({...contentForm, title: e.target.value})}
                          />
                          <select 
                            value={contentForm.type} 
                            onChange={(e) => setContentForm({...contentForm, type: e.target.value, content: '', videoUrl: ''})}
                            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                          >
                            <option value="text">📝 Text Content</option>
                            <option value="video">🎥 Video</option>
                            <option value="document">📄 Document</option>
                            <option value="quiz">🧠 Quiz</option>
                            <option value="test">🏆 Test</option>
                            <option value="coding">💻 Coding Challenge</option>
                          </select>
                        </div>
                        
                        {contentForm.type === 'text' && (
                          <div className="space-y-3 mb-4">
                            <Textarea
                              placeholder="Enter your text content here... You can include explanations, instructions, or learning material."
                              value={contentForm.content}
                              onChange={(e) => setContentForm({...contentForm, content: e.target.value})}
                              rows={6}
                              className="w-full"
                            />
                            <div className="bg-blue-50 rounded-lg p-3">
                              <p className="text-xs text-blue-700">
                                💡 Tip: Use clear, concise language. Break content into paragraphs for better readability.
                              </p>
                            </div>
                          </div>
                        )}
                        
                        {contentForm.type === 'video' && (
                          <div className="space-y-3 mb-4">
                            <Input
                              placeholder="https://www.youtube.com/watch?v=VIDEO_ID or https://youtu.be/VIDEO_ID"
                              value={contentForm.videoUrl}
                              onChange={(e) => setContentForm({...contentForm, videoUrl: e.target.value})}
                              className="w-full"
                            />
                            <div className="bg-red-50 rounded-lg p-3">
                              <div className="flex items-center gap-2 mb-2">
                                <Youtube className="w-4 h-4 text-red-600" />
                                <span className="text-sm font-medium text-red-900">Video URL Guidelines</span>
                              </div>
                              <ul className="text-xs text-red-700 space-y-1">
                                <li>• YouTube: https://www.youtube.com/watch?v=VIDEO_ID</li>
                                <li>• YouTube Short: https://youtu.be/VIDEO_ID</li>
                                <li>• Vimeo: https://vimeo.com/VIDEO_ID</li>
                              </ul>
                            </div>
                          </div>
                        )}
                        
                        {contentForm.type === 'document' && (
                          <div className="space-y-3 mb-4">
                            <Textarea
                              placeholder="Describe the document content and what students will learn..."
                              value={contentForm.content}
                              onChange={(e) => setContentForm({...contentForm, content: e.target.value})}
                              rows={3}
                              className="w-full"
                            />
                            <div className="bg-purple-50 rounded-lg p-3">
                              <div className="flex items-center gap-2 mb-2">
                                <Upload className="w-4 h-4 text-purple-600" />
                                <span className="text-sm font-medium text-purple-900">Document Upload</span>
                              </div>
                              <p className="text-xs text-purple-700 mb-2">
                                Upload PDFs, Word docs, presentations, or other learning materials
                              </p>
                              <input 
                                type="file" 
                                accept=".pdf,.doc,.docx,.ppt,.pptx,.txt"
                                className="text-xs text-purple-700"
                                onChange={(e) => {
                                  console.log('File selected:', e.target.files?.[0]);
                                }}
                              />
                            </div>
                          </div>
                        )}
                        
                        {(contentForm.type === 'quiz' || contentForm.type === 'test') && (
                          <div className="space-y-3 mb-4">
                            <Textarea
                              placeholder={`Enter ${contentForm.type} description and instructions...`}
                              value={contentForm.content}
                              onChange={(e) => setContentForm({...contentForm, content: e.target.value})}
                              rows={4}
                              className="w-full"
                            />
                            <div className={`rounded-lg p-3 ${
                              contentForm.type === 'test' ? 'bg-green-50' : 'bg-yellow-50'
                            }`}>
                              <div className="flex items-center gap-2 mb-2">
                                <Target className={`w-4 h-4 ${
                                  contentForm.type === 'test' ? 'text-green-600' : 'text-yellow-600'
                                }`} />
                                <span className={`text-sm font-medium ${
                                  contentForm.type === 'test' ? 'text-green-900' : 'text-yellow-900'
                                }`}>
                                  {contentForm.type === 'quiz' ? 'Quiz Setup' : 'Test Setup'}
                                </span>
                              </div>
                              <p className={`text-xs ${
                                contentForm.type === 'test' ? 'text-green-700' : 'text-yellow-700'
                              }`}>
                                {contentForm.type === 'quiz' 
                                  ? 'Quick knowledge check with immediate feedback'
                                  : 'Formal assessment that affects course progress'
                                }
                              </p>
                            </div>
                          </div>
                        )}
                        
                        {contentForm.type === 'coding' && (
                          <div className="space-y-3 mb-4">
                            <Textarea
                              placeholder="Enter coding challenge description and problem statement..."
                              value={contentForm.content}
                              onChange={(e) => setContentForm({...contentForm, content: e.target.value})}
                              rows={4}
                              className="w-full"
                            />
                            <div className="bg-orange-50 rounded-lg p-3">
                              <div className="flex items-center gap-2 mb-2">
                                <Code className="w-4 h-4 text-orange-600" />
                                <span className="text-sm font-medium text-orange-900">Coding Challenge Setup</span>
                              </div>
                              <p className="text-xs text-orange-700">
                                Interactive programming exercise with code editor and test cases
                              </p>
                            </div>
                          </div>
                        )}
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <Input
                            type="number"
                            placeholder="Order index"
                            value={contentForm.orderIndex}
                            onChange={(e) => setContentForm({...contentForm, orderIndex: e.target.value})}
                          />
                          <Input
                            type="number"
                            placeholder="Duration (minutes)"
                            value={contentForm.duration}
                            onChange={(e) => setContentForm({...contentForm, duration: e.target.value})}
                          />
                        </div>
                        
                        <div className="flex gap-3">
                          <Button 
                            onClick={() => {
                              if (contentForm.title.trim() && selectedModule) {
                                const newContent = {
                                  id: `temp_${Date.now()}`,
                                  title: contentForm.title,
                                  type: contentForm.type,
                                  content: contentForm.content,
                                  videoUrl: contentForm.videoUrl,
                                  orderIndex: parseInt(contentForm.orderIndex) || (tempContents[selectedModule.id]?.length || 0) + 1,
                                  duration: parseInt(contentForm.duration) || 0
                                };
                                const moduleContents = tempContents[selectedModule.id] || [];
                                setTempContents({
                                  ...tempContents,
                                  [selectedModule.id]: [...moduleContents, newContent]
                                });
                                setContentForm({
                                  title: '',
                                  type: 'text',
                                  content: '',
                                  videoUrl: '',
                                  orderIndex: '',
                                  duration: ''
                                });
                              }
                            }}
                            className="bg-purple-600 hover:bg-purple-700 text-white"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Content
                          </Button>
                          <Button 
                            variant="outline"
                            onClick={() => {
                              setShowContentForm(false);
                              setSelectedModule(null);
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex gap-4">
                      <Button 
                        onClick={() => handleCreateCourse({ preventDefault: () => {} } as any)}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        Save All Changes
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                createStep === 1 && (
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    if (validateCourseForm()) {
                      setCreateStep(2);
                    }
                  }} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Course Title *</label>
                        <Input
                          placeholder="Enter course title"
                          value={courseForm.title}
                          onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
                          required
                          className={`w-full ${errors.title ? 'border-red-500' : ''}`}
                        />
                        {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                        <Input
                          placeholder="e.g., Programming, Design, Business"
                          value={courseForm.category}
                          onChange={(e) => setCourseForm({...courseForm, category: e.target.value})}
                          className={`w-full ${errors.category ? 'border-red-500' : ''}`}
                        />
                        {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                      <RichTextEditor
                        value={courseForm.description}
                        onChange={(value) => setCourseForm({...courseForm, description: value})}
                        placeholder="Describe what students will learn in this course"
                      />
                      {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                    </div>



                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Prerequisites (Optional)</label>
                      <Textarea
                        placeholder="List any prerequisites for this course"
                        value={courseForm.prerequisites}
                        onChange={(e) => setCourseForm({...courseForm, prerequisites: e.target.value})}
                        rows={2}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty Level</label>
                        <select 
                          value={courseForm.difficulty} 
                          onChange={(e) => setCourseForm({...courseForm, difficulty: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
                        <Input
                          placeholder="English"
                          value={courseForm.language}
                          onChange={(e) => setCourseForm({...courseForm, language: e.target.value})}
                          className="w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Duration (minutes) *</label>
                        <Input
                          type="number"
                          placeholder="120"
                          min="1"
                          value={courseForm.estimatedDuration}
                          onChange={(e) => setCourseForm({...courseForm, estimatedDuration: e.target.value})}
                          className={`w-full ${errors.estimatedDuration ? 'border-red-500' : ''}`}
                        />
                        {errors.estimatedDuration && <p className="text-red-500 text-xs mt-1">{errors.estimatedDuration}</p>}
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h3 className="font-semibold text-gray-900 mb-4">Enrollment Settings</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Enrollment Type</label>
                          <select
                            value={courseForm.enrollmentType}
                            onChange={(e) => setCourseForm({...courseForm, enrollmentType: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                          >
                            <option value="free">Free</option>
                            <option value="paid">Paid</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Enrollment Limit</label>
                          <Input
                            type="number"
                            placeholder="Unlimited"
                            value={courseForm.enrollmentLimit}
                            onChange={(e) => setCourseForm({...courseForm, enrollmentLimit: e.target.value})}
                          />
                        </div>

                      </div>

                    </div>

                    <div className="flex gap-4">
                      <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2">
                        Next: Add Modules
                      </Button>
                      <Button type="button" variant="outline" onClick={() => {
                        setShowCreateForm(false);
                        resetCreateForm();
                      }}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                )
              )}
              
              {/* Step 2: Add Modules - Only for New Courses */}
              {!selectedCourse && createStep === 2 && (
                <div className="space-y-6">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-900 mb-2">Course: {courseForm.title}</h3>
                    <p className="text-blue-700 text-sm">Add modules to organize your course content</p>
                  </div>
                  
                  {/* Module Creation Form */}
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                    <h4 className="font-medium text-gray-900 mb-4">Add New Module</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <Input
                        placeholder="Module title (e.g., Introduction to Programming)"
                        value={moduleForm.title}
                        onChange={(e) => setModuleForm({...moduleForm, title: e.target.value})}
                      />
                      <Input
                        type="number"
                        placeholder="Order (1, 2, 3...)"
                        value={moduleForm.orderIndex}
                        onChange={(e) => setModuleForm({...moduleForm, orderIndex: e.target.value})}
                      />
                    </div>
                    <Textarea
                      placeholder="Module description"
                      value={moduleForm.description}
                      onChange={(e) => setModuleForm({...moduleForm, description: e.target.value})}
                      rows={3}
                      className="mb-4"
                    />
                    <Button 
                      onClick={() => {
                        if (moduleForm.title.trim()) {
                          const newModule = {
                            id: `temp_${Date.now()}`,
                            title: moduleForm.title,
                            description: moduleForm.description,
                            orderIndex: parseInt(moduleForm.orderIndex) || tempModules.length + 1,
                            contents: []
                          };
                          setTempModules([...tempModules, newModule]);
                          setModuleForm({ title: '', description: '', orderIndex: '' });
                        }
                      }}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Module
                    </Button>
                  </div>
                  
                  {/* Added Modules List */}
                  {tempModules.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="font-medium text-gray-900">Added Modules ({tempModules.length})</h4>
                      {tempModules.sort((a, b) => a.orderIndex - b.orderIndex).map((module, index) => (
                        <div key={module.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                                  Module {index + 1}
                                </span>
                                <h5 className="font-semibold text-gray-900">{module.title}</h5>
                              </div>
                              <p className="text-gray-600 text-sm">{module.description}</p>
                            </div>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setTempModules(tempModules.filter(m => m.id !== module.id));
                                const newContents = {...tempContents};
                                delete newContents[module.id];
                                setTempContents(newContents);
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div className="flex gap-4">
                    <Button 
                      onClick={() => setCreateStep(1)}
                      variant="outline"
                    >
                      Back: Course Info
                    </Button>
                    <Button 
                      onClick={() => {
                        if (tempModules.length > 0) {
                          setCreateStep(3);
                        } else {
                          alert('Please add at least one module before proceeding.');
                        }
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                      disabled={tempModules.length === 0}
                    >
                      Next: Add Content ({tempModules.length} modules)
                    </Button>
                    <Button 
                      onClick={() => {
                        if (tempModules.length > 0) {
                          handleCreateCourse({ preventDefault: () => {} } as any);
                        } else {
                          alert('Please add at least one module.');
                        }
                      }}
                      variant="outline"
                      disabled={tempModules.length === 0}
                    >
                      Skip Content & Create Course
                    </Button>
                  </div>
                </div>
              )}
              
              {/* Step 3: Add Content - Only for New Courses */}
              {!selectedCourse && createStep === 3 && (
                <div className="space-y-6">
                  <div className="bg-green-50 rounded-lg p-4">
                    <h3 className="font-semibold text-green-900 mb-2">Course: {courseForm.title}</h3>
                    <p className="text-green-700 text-sm">Add content to your {tempModules.length} modules</p>
                  </div>
                  
                  {/* Module Selection */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {tempModules.map((module, index) => (
                      <div key={module.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
                           onClick={() => setSelectedModule(module)}>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="bg-purple-600 text-white text-xs px-2 py-1 rounded-full">
                            Module {index + 1}
                          </span>
                          <h5 className="font-medium text-gray-900">{module.title}</h5>
                        </div>
                        <p className="text-xs text-gray-600 mb-2">{module.description}</p>
                        <p className="text-xs text-purple-600">
                          {tempContents[module.id]?.length || 0} content items
                        </p>
                      </div>
                    ))}
                  </div>
                  
                  {/* Content Creation Form */}
                  {selectedModule && (
                    <div className="border-2 border-dashed border-purple-300 rounded-lg p-6 bg-purple-50">
                      <h4 className="font-medium text-purple-900 mb-4">
                        Add Content to: {selectedModule.title}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <Input
                          placeholder="Content title"
                          value={contentForm.title}
                          onChange={(e) => setContentForm({...contentForm, title: e.target.value})}
                        />
                        <select 
                          value={contentForm.type} 
                          onChange={(e) => setContentForm({...contentForm, type: e.target.value, content: '', videoUrl: ''})}
                          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                        >
                          <option value="text">📝 Text Content</option>
                          <option value="video">🎥 Video</option>
                          <option value="document">📄 Document</option>
                          <option value="quiz">🧠 Quiz</option>
                          <option value="test">🏆 Test</option>
                          <option value="coding">💻 Coding Challenge</option>
                        </select>
                      </div>
                      
                      {contentForm.type === 'text' && (
                        <Textarea
                          placeholder="Enter your text content here..."
                          value={contentForm.content}
                          onChange={(e) => setContentForm({...contentForm, content: e.target.value})}
                          rows={4}
                          className="mb-4"
                        />
                      )}
                      
                      {contentForm.type === 'video' && (
                        <Input
                          placeholder="https://www.youtube.com/watch?v=..."
                          value={contentForm.videoUrl}
                          onChange={(e) => setContentForm({...contentForm, videoUrl: e.target.value})}
                          className="mb-4"
                        />
                      )}
                      
                      {(contentForm.type === 'quiz' || contentForm.type === 'test' || contentForm.type === 'coding' || contentForm.type === 'document') && (
                        <Textarea
                          placeholder={`Enter ${contentForm.type} description...`}
                          value={contentForm.content}
                          onChange={(e) => setContentForm({...contentForm, content: e.target.value})}
                          rows={3}
                          className="mb-4"
                        />
                      )}
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <Input
                          type="number"
                          placeholder="Order index"
                          value={contentForm.orderIndex}
                          onChange={(e) => setContentForm({...contentForm, orderIndex: e.target.value})}
                        />
                        <Input
                          type="number"
                          placeholder="Duration (minutes)"
                          value={contentForm.duration}
                          onChange={(e) => setContentForm({...contentForm, duration: e.target.value})}
                        />
                      </div>
                      
                      <Button 
                        onClick={() => {
                          if (contentForm.title.trim() && selectedModule) {
                            const newContent = {
                              id: `temp_${Date.now()}`,
                              title: contentForm.title,
                              type: contentForm.type,
                              content: contentForm.content,
                              videoUrl: contentForm.videoUrl,
                              orderIndex: parseInt(contentForm.orderIndex) || (tempContents[selectedModule.id]?.length || 0) + 1,
                              duration: parseInt(contentForm.duration) || 0
                            };
                            const moduleContents = tempContents[selectedModule.id] || [];
                            setTempContents({
                              ...tempContents,
                              [selectedModule.id]: [...moduleContents, newContent]
                            });
                            setContentForm({
                              title: '',
                              type: 'text',
                              content: '',
                              videoUrl: '',
                              orderIndex: '',
                              duration: ''
                            });
                          }
                        }}
                        className="bg-purple-600 hover:bg-purple-700 text-white"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Content
                      </Button>
                    </div>
                  )}
                  
                  {/* Content Summary */}
                  {Object.keys(tempContents).length > 0 && (
                    <div className="space-y-3">
                      <h4 className="font-medium text-gray-900">Content Summary</h4>
                      {tempModules.map((module) => {
                        const moduleContents = tempContents[module.id] || [];
                        return moduleContents.length > 0 ? (
                          <div key={module.id} className="border border-gray-200 rounded-lg p-4">
                            <h5 className="font-medium text-gray-900 mb-2">{module.title}</h5>
                            <div className="space-y-1">
                              {moduleContents.map((content, index) => (
                                <div key={content.id} className="flex items-center justify-between text-sm">
                                  <span className="text-gray-700">{index + 1}. {content.title} ({content.type})</span>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => {
                                      const newContents = {...tempContents};
                                      newContents[module.id] = moduleContents.filter(c => c.id !== content.id);
                                      setTempContents(newContents);
                                    }}
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : null;
                      })}
                    </div>
                  )}
                  
                  <div className="flex gap-4">
                    <Button 
                      onClick={() => setCreateStep(2)}
                      variant="outline"
                    >
                      Back: Modules
                    </Button>
                    <Button 
                      onClick={() => handleCreateCourse({ preventDefault: () => {} } as any)}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      Create Complete Course
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Courses Display */}
          {loading ? (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading courses...</p>
            </div>
          ) : courses.length > 0 ? (() => {
            const filteredCourses = courses.filter(course => {
              const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                   course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                   course.category.toLowerCase().includes(searchTerm.toLowerCase());
              const matchesCategory = filterCategory === 'all' || course.category === filterCategory;
              const matchesStatus = filterStatus === 'all' || 
                                   (filterStatus === 'published' && course.isPublished) ||
                                   (filterStatus === 'draft' && !course.isPublished);
              return matchesSearch && matchesCategory && matchesStatus;
            });
            
            return filteredCourses.length > 0 ? (
              <div className={viewMode === 'grid' ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-3' : 'space-y-6'}>
                {filteredCourses.map((course) => (
                <div key={course.id} className={`group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-blue-200 ${viewMode === 'grid' ? 'transform hover:-translate-y-1' : ''}`}>
                  {/* Course Status Bar */}
                  <div className={`h-2 ${course.isPublished ? 'bg-gradient-to-r from-green-500 to-green-600' : 'bg-gradient-to-r from-yellow-500 to-orange-500'}`}></div>
                  
                  {/* Course Header */}
                  <div className="p-6 border-b border-gray-200">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className={`p-2 rounded-lg ${course.isPublished ? 'bg-green-50' : 'bg-yellow-50'} group-hover:scale-110 transition-transform`}>
                            <BookOpen className={`w-6 h-6 ${course.isPublished ? 'text-green-600' : 'text-yellow-600'}`} />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-700 transition-colors">{course.title}</h3>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant={course.isPublished ? "default" : "secondary"} className="px-3 py-1">
                                {course.isPublished ? (
                                  <><Eye className="w-3 h-3 mr-1" /> Published</>
                                ) : (
                                  <><EyeOff className="w-3 h-3 mr-1" /> Draft</>
                                )}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {course.modules?.length || 0} modules
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div 
                          className="text-gray-600 mb-4 line-clamp-3 text-sm leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: course.description.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ') }}
                        />
                        
                        {/* Course Stats */}
                        <div className="grid grid-cols-2 gap-3 mb-4">
                          <div className="bg-blue-50 rounded-lg p-3 text-center">
                            <Clock className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                            <div className="text-lg font-bold text-blue-900">{course.estimatedDuration}</div>
                            <div className="text-xs text-blue-700">Minutes</div>
                          </div>
                          <div className="bg-green-50 rounded-lg p-3 text-center">
                            <BookOpen className="w-5 h-5 text-green-600 mx-auto mb-1" />
                            <div className="text-lg font-bold text-green-900">{course.modules?.length || 0}</div>
                            <div className="text-xs text-green-700">Modules</div>
                          </div>
                        </div>
                        
                        {/* Course Meta */}
                        <div className="flex flex-wrap gap-2 mb-4">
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
                          <Badge variant="outline" className="text-xs border-purple-200 text-purple-700">
                            {course.category}
                          </Badge>
                          <Badge variant="outline" className="text-xs border-gray-200 text-gray-700">
                            {course.language || 'English'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2 mt-4">
                      <Button
                        variant={course.isPublished ? "destructive" : "default"}
                        size="sm"
                        onClick={() => togglePublishCourse(course.id, course.isPublished)}
                        className="flex-1 min-w-0"
                      >
                        {course.isPublished ? (
                          <><EyeOff className="w-4 h-4 mr-1" /> Unpublish</>
                        ) : (
                          <><Eye className="w-4 h-4 mr-1" /> Publish</>
                        )}
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => fetchCourseEnrollments(course.id, course.title)}
                        disabled={loadingEnrollments}
                      >
                        <UserCheck className="w-4 h-4 mr-1" />
                        {loadingEnrollments ? 'Loading...' : 'Enrollments'}
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="px-3"
                        onClick={() => {
                          setCourseForm({
                            title: course.title,
                            description: course.description,
                            category: course.category,
                            difficulty: course.difficulty,
                            language: course.language || 'English',
                            estimatedDuration: course.estimatedDuration.toString(),
                            prerequisites: '',
                            thumbnail: null,
                            enrollmentType: 'free',
                            enrollmentLimit: ''
                          });
                          setSelectedCourse(course);
                          // Load existing modules and content
                          if (course.modules) {
                            setTempModules(course.modules.map(m => ({
                              ...m,
                              id: m.id.toString()
                            })));
                            const contentMap: {[key: string]: any[]} = {};
                            course.modules.forEach(module => {
                              if (module.contents) {
                                contentMap[module.id.toString()] = module.contents;
                              }
                            });
                            setTempContents(contentMap);
                          }
                          setCreateStep(1);
                          setShowCreateForm(true);
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="px-3"
                        onClick={() => {
                          const expanded = new Set(expandedCourses);
                          if (expanded.has(course.id)) {
                            expanded.delete(course.id);
                          } else {
                            expanded.add(course.id);
                          }
                          setExpandedCourses(expanded);
                        }}
                      >
                        {expandedCourses.has(course.id) ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </Button>
                      <Button 
                        variant="destructive" 
                        size="sm"
                        className="px-3"
                        onClick={() => {
                          if (confirm(`Delete course "${course.title}"? This cannot be undone.`)) {
                            deleteCourse(course.id);
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Course Content - Collapsible */}
                  {expandedCourses.has(course.id) && (
                  <div className="p-6 bg-gray-50">
                    {/* Modules Section */}
                    <div className="flex justify-between items-center mb-6">
                      <h4 className="text-lg font-semibold text-gray-900">
                        Course Modules ({course.modules?.length || 0})
                      </h4>
                      <Button 
                        variant="outline"
                        onClick={() => {
                          setSelectedCourse(course);
                          setShowModuleForm(true);
                        }}
                        className="px-4 py-2"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Module
                      </Button>
                    </div>

                    {/* Module Form */}
                    {showModuleForm && selectedCourse?.id === course.id && (
                      <div className="bg-blue-50 rounded-lg p-4 mb-6 border-2 border-dashed border-blue-300">
                        <h5 className="font-medium text-blue-900 mb-4">Add New Module</h5>
                        <form onSubmit={handleAddModule} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                              placeholder="Module title"
                              value={moduleForm.title}
                              onChange={(e) => setModuleForm({...moduleForm, title: e.target.value})}
                              required
                            />
                            <Input
                              type="number"
                              placeholder="Order (1, 2, 3...)"
                              value={moduleForm.orderIndex}
                              onChange={(e) => setModuleForm({...moduleForm, orderIndex: e.target.value})}
                            />
                          </div>
                          <Textarea
                            placeholder="Module description"
                            value={moduleForm.description}
                            onChange={(e) => setModuleForm({...moduleForm, description: e.target.value})}
                            rows={3}
                          />
                          <div className="flex gap-3">
                            <Button type="submit" size="sm" className="bg-blue-600 hover:bg-blue-700">
                              Add Module
                            </Button>
                            <Button type="button" size="sm" variant="outline" onClick={() => setShowModuleForm(false)}>
                              Cancel
                            </Button>
                          </div>
                        </form>
                      </div>
                    )}

                    {/* Modules List */}
                    <div className="space-y-4">
                      {course.modules?.sort((a, b) => a.orderIndex - b.orderIndex).map((module, index) => (
                        <div key={module.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                                  Module {index + 1}
                                </span>
                                <h5 className="font-semibold text-gray-900">{module.title}</h5>
                              </div>
                              <p className="text-gray-600 text-sm mb-2">{module.description}</p>
                              <p className="text-xs text-gray-500">
                                {module.contents?.length || 0} content items
                              </p>
                            </div>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => {
                                setSelectedModule(module);
                                setShowContentForm(true);
                              }}
                            >
                              <Plus className="w-4 h-4 mr-1" />
                              Add Content
                            </Button>
                          </div>

                          {/* Content Form */}
                          {showContentForm && selectedModule?.id === module.id && (
                            <div className="bg-green-50 rounded-lg p-4 mb-4 border-2 border-dashed border-green-300">
                              <h6 className="font-medium text-green-900 mb-4">Add Content to {module.title}</h6>
                              <form onSubmit={handleAddContent} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <Input
                                    placeholder="Content title"
                                    value={contentForm.title}
                                    onChange={(e) => setContentForm({...contentForm, title: e.target.value})}
                                    required
                                  />
                                  <select 
                                    value={contentForm.type} 
                                    onChange={(e) => setContentForm({...contentForm, type: e.target.value, content: '', videoUrl: ''})}
                                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                                  >
                                    <option value="text">📝 Text Content</option>
                                    <option value="video">🎥 Video (YouTube/Vimeo)</option>
                                    <option value="document">📄 Document (PDF/Files)</option>
                                    <option value="quiz">🧠 Quiz (Quick Assessment)</option>
                                    <option value="test">🏆 Test (Formal Assessment)</option>
                                    <option value="coding">💻 Coding Challenge</option>
                                  </select>
                                </div>
                                
                                {contentForm.type === 'text' && (
                                  <div className="space-y-2">
                                    <Textarea
                                      placeholder="Enter your text content here... You can include explanations, instructions, or learning material."
                                      value={contentForm.content}
                                      onChange={(e) => setContentForm({...contentForm, content: e.target.value})}
                                      rows={6}
                                      className="w-full"
                                    />
                                    <p className="text-xs text-gray-500">
                                      📝 Tip: Use clear, concise language. Break content into paragraphs for better readability.
                                    </p>
                                  </div>
                                )}
                                
                                {contentForm.type === 'video' && (
                                  <div className="space-y-3">
                                    <Input
                                      placeholder="https://www.youtube.com/watch?v=..."
                                      value={contentForm.videoUrl}
                                      onChange={(e) => setContentForm({...contentForm, videoUrl: e.target.value})}
                                      className="w-full"
                                    />
                                    <div className="bg-blue-50 rounded-lg p-3">
                                      <div className="flex items-center gap-2 mb-2">
                                        <Youtube className="w-4 h-4 text-red-600" />
                                        <span className="text-sm font-medium text-blue-900">Video URL Guidelines</span>
                                      </div>
                                      <ul className="text-xs text-blue-700 space-y-1">
                                        <li>• YouTube: https://www.youtube.com/watch?v=VIDEO_ID</li>
                                        <li>• YouTube Short: https://youtu.be/VIDEO_ID</li>
                                        <li>• Vimeo: https://vimeo.com/VIDEO_ID</li>
                                      </ul>
                                    </div>
                                  </div>
                                )}
                                
                                {(contentForm.type === 'quiz' || contentForm.type === 'test') && (
                                  <div className="space-y-3">
                                    <Textarea
                                      placeholder={`Enter ${contentForm.type} description and instructions...`}
                                      value={contentForm.content}
                                      onChange={(e) => setContentForm({...contentForm, content: e.target.value})}
                                      rows={4}
                                      className="w-full"
                                    />
                                    <div className="bg-yellow-50 rounded-lg p-3">
                                      <div className="flex items-center gap-2 mb-2">
                                        <Target className="w-4 h-4 text-yellow-600" />
                                        <span className="text-sm font-medium text-yellow-900">
                                          {contentForm.type === 'quiz' ? 'Quiz Setup' : 'Test Setup'}
                                        </span>
                                      </div>
                                      <p className="text-xs text-yellow-700">
                                        {contentForm.type === 'quiz' 
                                          ? 'Quick knowledge check with immediate feedback'
                                          : 'Formal assessment that affects course progress'
                                        }
                                      </p>
                                    </div>
                                  </div>
                                )}
                                
                                {contentForm.type === 'coding' && (
                                  <div className="space-y-3">
                                    <Textarea
                                      placeholder="Enter coding challenge description and problem statement..."
                                      value={contentForm.content}
                                      onChange={(e) => setContentForm({...contentForm, content: e.target.value})}
                                      rows={4}
                                      className="w-full"
                                    />
                                    <div className="bg-orange-50 rounded-lg p-3">
                                      <div className="flex items-center gap-2 mb-2">
                                        <Play className="w-4 h-4 text-orange-600" />
                                        <span className="text-sm font-medium text-orange-900">Coding Challenge Setup</span>
                                      </div>
                                      <p className="text-xs text-orange-700">
                                        Interactive programming exercise with code editor and test cases
                                      </p>
                                    </div>
                                  </div>
                                )}
                                
                                {contentForm.type === 'document' && (
                                  <div className="space-y-3">
                                    <Textarea
                                      placeholder="Describe the document content and what students will learn..."
                                      value={contentForm.content}
                                      onChange={(e) => setContentForm({...contentForm, content: e.target.value})}
                                      rows={3}
                                      className="w-full"
                                    />
                                    <div className="bg-purple-50 rounded-lg p-3">
                                      <div className="flex items-center gap-2 mb-2">
                                        <Upload className="w-4 h-4 text-purple-600" />
                                        <span className="text-sm font-medium text-purple-900">Document Upload</span>
                                      </div>
                                      <p className="text-xs text-purple-700 mb-2">
                                        Upload PDFs, Word docs, presentations, or other learning materials
                                      </p>
                                      <input 
                                        type="file" 
                                        accept=".pdf,.doc,.docx,.ppt,.pptx,.txt"
                                        className="text-xs text-purple-700"
                                        onChange={(e) => {
                                          // Handle file upload here
                                          console.log('File selected:', e.target.files?.[0]);
                                        }}
                                      />
                                    </div>
                                  </div>
                                )}
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <Input
                                    type="number"
                                    placeholder="Order index"
                                    value={contentForm.orderIndex}
                                    onChange={(e) => setContentForm({...contentForm, orderIndex: e.target.value})}
                                  />
                                  <Input
                                    type="number"
                                    placeholder="Duration (minutes)"
                                    value={contentForm.duration}
                                    onChange={(e) => setContentForm({...contentForm, duration: e.target.value})}
                                  />
                                </div>
                                
                                <div className="flex gap-3">
                                  <Button type="submit" size="sm" className="bg-green-600 hover:bg-green-700">
                                    Add Content
                                  </Button>
                                  <Button type="button" size="sm" variant="outline" onClick={() => setShowContentForm(false)}>
                                    Cancel
                                  </Button>
                                </div>
                              </form>
                            </div>
                          )}

                          {/* Content Items */}
                          {module.contents && module.contents.length > 0 && (
                            <div className="space-y-2">
                              <h6 className="font-medium text-gray-700 text-sm mb-3">Content Items:</h6>
                              {module.contents.sort((a, b) => a.orderIndex - b.orderIndex).map((content, contentIndex) => (
                                <div key={content.id} className="flex items-center justify-between p-3 bg-white rounded border">
                                  <div className="flex items-center gap-3">
                                    <span className="text-xs text-gray-500">#{contentIndex + 1}</span>
                                    {content.type === 'video' && <Video className="w-4 h-4 text-red-500" />}
                                    {content.type === 'text' && <FileText className="w-4 h-4 text-blue-500" />}
                                    {content.type === 'test' && <Play className="w-4 h-4 text-green-500" />}
                                    {content.type === 'quiz' && <Target className="w-4 h-4 text-blue-500" />}
                                    {content.type === 'document' && <Upload className="w-4 h-4 text-purple-500" />}
                                    {content.type === 'coding' && <Play className="w-4 h-4 text-orange-500" />}
                                    <div>
                                      <span className="text-sm font-medium text-gray-900">{content.title}</span>
                                      <div className="flex items-center gap-2 mt-1">
                                        <Badge variant="outline" className="text-xs">
                                          {content.type}
                                        </Badge>
                                        {content.duration > 0 && (
                                          <span className="text-xs text-gray-500">{content.duration}min</span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => {
                                      // Edit content functionality
                                      const editContent = {
                                        id: content.id,
                                        title: content.title,
                                        type: content.type,
                                        content: content.content || '',
                                        videoUrl: content.videoUrl || '',
                                        orderIndex: content.orderIndex,
                                        duration: content.duration
                                      };
                                      setEditingContent(editContent);
                                      setSelectedModule(module);
                                      setContentForm({
                                        title: content.title,
                                        type: content.type,
                                        content: content.content || '',
                                        videoUrl: content.videoUrl || '',
                                        orderIndex: content.orderIndex.toString(),
                                        duration: content.duration.toString()
                                      });
                                    }}
                                  >
                                    <Edit className="w-3 h-3" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Course Analytics */}
                    <div className="mt-8 pt-6 border-t border-gray-200">
                      <h5 className="font-semibold text-gray-900 mb-4">Course Analytics</h5>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-blue-50 rounded-lg p-4 text-center">
                          <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                          <div className="text-2xl font-bold text-blue-900">0</div>
                          <div className="text-sm text-blue-700">Enrollments</div>
                        </div>
                        <div className="bg-green-50 rounded-lg p-4 text-center">
                          <BarChart3 className="w-8 h-8 text-green-600 mx-auto mb-2" />
                          <div className="text-2xl font-bold text-green-900">0%</div>
                          <div className="text-sm text-green-700">Completion Rate</div>
                        </div>
                        <div className="bg-purple-50 rounded-lg p-4 text-center">
                          <BookOpen className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                          <div className="text-2xl font-bold text-purple-900">0%</div>
                          <div className="text-sm text-purple-700">Avg Progress</div>
                        </div>
                        <div className="bg-orange-50 rounded-lg p-4 text-center">
                          <Play className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                          <div className="text-2xl font-bold text-orange-900">0</div>
                          <div className="text-sm text-orange-700">Active Students</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  )}
                </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                <Search className="w-20 h-20 text-gray-300 mx-auto mb-6" />
                <h3 className="text-xl font-semibold text-gray-900 mb-3">No courses match your filters</h3>
                <p className="text-gray-600 mb-6">Try adjusting your search terms or filters</p>
                <Button 
                  onClick={() => {
                    setSearchTerm('');
                    setFilterCategory('all');
                    setFilterStatus('all');
                  }} 
                  variant="outline"
                >
                  Clear Filters
                </Button>
              </div>
            );
          })() : (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
              <BookOpen className="w-20 h-20 text-gray-300 mx-auto mb-6" />
              <h3 className="text-xl font-semibold text-gray-900 mb-3">No courses yet</h3>
              <p className="text-gray-600 mb-6">Create your first course to get started with the learning platform</p>
              <Button onClick={() => setShowCreateForm(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3">
                <Plus className="w-5 h-5 mr-2" />
                Create Your First Course
              </Button>
            </div>
          )}

          {/* Enrollments Modal */}
          {showEnrollments && selectedCourseEnrollments && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Course Enrollments</h3>
                      <p className="text-gray-600 mt-1">{selectedCourseEnrollments.title}</p>
                    </div>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setShowEnrollments(false);
                        setSelectedCourseEnrollments(null);
                        setEnrollments([]);
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="p-6 max-h-96 overflow-y-auto">
                  {enrollments.length > 0 ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {enrollments.map((enrollment: any, index: number) => (
                          <div key={enrollment.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                  <Users className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                  <h4 className="font-semibold text-gray-900">
                                    {enrollment.student?.name || enrollment.student?.username || `Student ${index + 1}`}
                                  </h4>
                                  <p className="text-sm text-gray-500">
                                    ID: {enrollment.studentId}
                                  </p>
                                </div>
                              </div>
                              <Badge 
                                variant={enrollment.completedAt ? "default" : "secondary"}
                                className="text-xs"
                              >
                                {enrollment.completedAt ? 'Completed' : 'In Progress'}
                              </Badge>
                            </div>
                            
                            <div className="space-y-2 text-sm">
                              {enrollment.student?.email && (
                                <div className="flex items-center gap-2 text-gray-600">
                                  <Mail className="w-4 h-4" />
                                  <span>{enrollment.student.email}</span>
                                </div>
                              )}
                              
                              <div className="flex items-center gap-2 text-gray-600">
                                <Calendar className="w-4 h-4" />
                                <span>Enrolled: {new Date(enrollment.enrolledAt).toLocaleDateString()}</span>
                              </div>
                              
                              {enrollment.completedAt && (
                                <div className="flex items-center gap-2 text-green-600">
                                  <Award className="w-4 h-4" />
                                  <span>Completed: {new Date(enrollment.completedAt).toLocaleDateString()}</span>
                                </div>
                              )}
                              
                              <div className="mt-3">
                                <div className="flex justify-between items-center mb-1">
                                  <span className="text-xs text-gray-500">Progress</span>
                                  <span className="text-xs font-medium text-gray-700">
                                    {Math.round(enrollment.progress || 0)}%
                                  </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div 
                                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${Math.round(enrollment.progress || 0)}%` }}
                                  ></div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-3">Enrollment Summary</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                          <div>
                            <div className="text-2xl font-bold text-blue-600">{enrollments.length}</div>
                            <div className="text-sm text-gray-600">Total Students</div>
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-green-600">
                              {enrollments.filter(e => e.completedAt).length}
                            </div>
                            <div className="text-sm text-gray-600">Completed</div>
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-yellow-600">
                              {enrollments.filter(e => !e.completedAt && (e.progress || 0) > 0).length}
                            </div>
                            <div className="text-sm text-gray-600">In Progress</div>
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-purple-600">
                              {enrollments.length > 0 ? Math.round(enrollments.reduce((acc, e) => acc + (e.progress || 0), 0) / enrollments.length) : 0}%
                            </div>
                            <div className="text-sm text-gray-600">Avg Progress</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">No Enrollments Yet</h4>
                      <p className="text-gray-600">This course doesn't have any enrolled students yet.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminCourseManagement;