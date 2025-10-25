const { Course, CourseModule, CourseContent, CourseEnrollment, CourseProgress, CourseComment } = require('../models');

// Admin: Create Course
const createCourse = async (req, res) => {
  try {
    const { title, description, category, difficulty, language, estimatedDuration, modules } = req.body;
    
    // Validate required fields
    if (!title || !description || !category) {
      return res.status(400).json({ 
        success: false, 
        message: 'Title, description, and category are required' 
      });
    }
    
    const createdBy = req.user?.id || 1; // Default admin ID

    const course = await Course.create({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      difficulty: difficulty || 'Beginner',
      language: language || 'English',
      estimatedDuration: parseInt(estimatedDuration) || 0,
      createdBy,
      isPublished: false,
      thumbnail: req.file ? req.file.path : null
    });

    // Create modules and content if provided
    if (modules && Array.isArray(modules)) {
      for (const moduleData of modules) {
        const createdModule = await CourseModule.create({
          courseId: course.id,
          title: moduleData.title,
          description: moduleData.description,
          orderIndex: moduleData.orderIndex || 0
        });

        // Create content for this module
        if (moduleData.contents && Array.isArray(moduleData.contents)) {
          for (const contentData of moduleData.contents) {
            await CourseContent.create({
              moduleId: createdModule.id,
              title: contentData.title,
              type: contentData.type,
              content: contentData.content || null,
              videoUrl: contentData.videoUrl || null,
              orderIndex: contentData.orderIndex || 0,
              duration: contentData.duration || 0
            });
          }
        }
      }
    }

    // Fetch the complete course with modules and content
    const completeCourse = await Course.findByPk(course.id, {
      include: [
        {
          model: CourseModule,
          as: 'modules',
          include: [
            {
              model: CourseContent,
              as: 'contents'
            }
          ]
        }
      ]
    });

    res.status(201).json({ success: true, course: completeCourse });
  } catch (error) {
    console.error('Create course error:', error);
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ 
        success: false, 
        message: 'Validation error: ' + error.errors.map(e => e.message).join(', ') 
      });
    }
    res.status(500).json({ success: false, message: 'Failed to create course' });
  }
};

// Admin: Get All Courses
const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.findAll({
      include: [
        {
          model: CourseModule,
          as: 'modules',
          required: false,
          include: [
            {
              model: CourseContent,
              as: 'contents',
              required: false
            }
          ]
        }
      ],
      order: [
        ['createdAt', 'DESC']
      ]
    });

    res.json({ success: true, courses });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch courses' });
  }
};

// Student: Get Published Courses
const getPublishedCourses = async (req, res) => {
  try {
    const courses = await Course.findAll({
      where: { isPublished: true },
      include: [
        {
          model: CourseModule,
          as: 'modules',
          include: [
            {
              model: CourseContent,
              as: 'contents',
              order: [['orderIndex', 'ASC']]
            }
          ],
          order: [['orderIndex', 'ASC']]
        }
      ],
      order: [
        ['publishDate', 'DESC'],
        [{ model: CourseModule, as: 'modules' }, 'orderIndex', 'ASC'],
        [{ model: CourseModule, as: 'modules' }, { model: CourseContent, as: 'contents' }, 'orderIndex', 'ASC']
      ]
    });

    res.json({ success: true, courses });
  } catch (error) {
    console.error('Get published courses error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Update Course
const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, difficulty, language, estimatedDuration, isPublished, publishDate } = req.body;
    
    const updateData = {
      title,
      description,
      category,
      difficulty,
      language,
      estimatedDuration: parseInt(estimatedDuration) || 0,
      isPublished: Boolean(isPublished),
      publishDate
    };

    if (req.file) {
      updateData.thumbnail = req.file.path;
    }

    await Course.update(updateData, { where: { id } });
    const course = await Course.findByPk(id, {
      include: [
        {
          model: CourseModule,
          as: 'modules',
          include: [
            {
              model: CourseContent,
              as: 'contents'
            }
          ]
        }
      ]
    });

    res.json({ success: true, course });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Delete Course
const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    await Course.destroy({ where: { id } });
    res.json({ success: true, message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Add Module to Course
const addModule = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title, description, orderIndex } = req.body;

    // Validate required fields
    if (!title || !description) {
      return res.status(400).json({ 
        success: false, 
        message: 'Title and description are required' 
      });
    }

    // Check if course exists
    const course = await Course.findByPk(parseInt(courseId));
    if (!course) {
      return res.status(404).json({ 
        success: false, 
        message: 'Course not found' 
      });
    }

    const module = await CourseModule.create({
      courseId: parseInt(courseId),
      title: title.trim(),
      description: description.trim(),
      orderIndex: parseInt(orderIndex) || 0
    });

    res.status(201).json({ success: true, module });
  } catch (error) {
    console.error('Add module error:', error);
    res.status(500).json({ success: false, message: 'Failed to add module' });
  }
};

// Admin: Add Content to Module
const addContent = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { title, type, content, videoUrl, orderIndex, duration, testId } = req.body;

    // Validate required fields
    if (!title || !type) {
      return res.status(400).json({ 
        success: false, 
        message: 'Title and type are required' 
      });
    }

    // Validate content type
    const validTypes = ['text', 'video', 'document', 'quiz', 'test', 'coding'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid content type' 
      });
    }

    // Check if module exists
    const module = await CourseModule.findByPk(parseInt(moduleId));
    if (!module) {
      return res.status(404).json({ 
        success: false, 
        message: 'Module not found' 
      });
    }

    const contentData = {
      moduleId: parseInt(moduleId),
      title: title.trim(),
      type,
      content: content ? content.trim() : null,
      videoUrl: videoUrl ? videoUrl.trim() : null,
      orderIndex: parseInt(orderIndex) || 0,
      duration: parseInt(duration) || 0,
      testId: testId ? parseInt(testId) : null,
      filePath: req.file ? req.file.path : null
    };

    const courseContent = await CourseContent.create(contentData);
    res.status(201).json({ success: true, content: courseContent });
  } catch (error) {
    console.error('Add content error:', error);
    res.status(500).json({ success: false, message: 'Failed to add content' });
  }
};

// Student: Enroll in Course
const enrollCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user?.id || 1; // Default student ID

    const existingEnrollment = await CourseEnrollment.findOne({
      where: { courseId: parseInt(courseId), studentId }
    });

    if (existingEnrollment) {
      return res.status(400).json({ success: false, message: 'Already enrolled in this course' });
    }

    const enrollment = await CourseEnrollment.create({
      courseId: parseInt(courseId),
      studentId
    });

    res.status(201).json({ success: true, enrollment });
  } catch (error) {
    console.error('Enroll course error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Student: Get Enrolled Courses
const getEnrolledCourses = async (req, res) => {
  try {
    const studentId = req.user?.id || 1; // Default student ID

    const enrollments = await CourseEnrollment.findAll({
      where: { studentId },
      include: [
        {
          model: Course,
          as: 'course',
          where: { isPublished: true },
          include: [
            {
              model: CourseModule,
              as: 'modules',
              include: [
                {
                  model: CourseContent,
                  as: 'contents',
                  order: [['orderIndex', 'ASC']]
                }
              ],
              order: [['orderIndex', 'ASC']]
            }
          ]
        }
      ],
      order: [
        ['enrolledAt', 'DESC'],
        [{ model: Course, as: 'course' }, { model: CourseModule, as: 'modules' }, 'orderIndex', 'ASC'],
        [{ model: Course, as: 'course' }, { model: CourseModule, as: 'modules' }, { model: CourseContent, as: 'contents' }, 'orderIndex', 'ASC']
      ]
    });

    res.json({ success: true, enrollments });
  } catch (error) {
    console.error('Get enrolled courses error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Student: Mark Content as Complete
const markContentComplete = async (req, res) => {
  try {
    const { contentId } = req.params;
    const { enrollmentId, timeSpent, notes } = req.body;
    const { StudentPoints } = require('../models');

    const [progress, created] = await CourseProgress.findOrCreate({
      where: { enrollmentId: parseInt(enrollmentId), contentId: parseInt(contentId) },
      defaults: {
        completed: true,
        completedAt: new Date(),
        timeSpent: parseInt(timeSpent) || 0,
        notes: notes || null
      }
    });

    let pointsAwarded = 0;
    if (!created && !progress.completed) {
      await progress.update({
        completed: true,
        completedAt: new Date(),
        timeSpent: (progress.timeSpent || 0) + (parseInt(timeSpent) || 0),
        notes: notes || progress.notes
      });
      pointsAwarded = 10; // 10 points per content completion
    } else if (created) {
      pointsAwarded = 10; // 10 points per content completion
    }

    // Award points for content completion
    if (pointsAwarded > 0) {
      const enrollment = await CourseEnrollment.findByPk(parseInt(enrollmentId));
      const studentId = enrollment?.studentId || 1;
      
      const [studentPoints] = await StudentPoints.findOrCreate({
        where: { studentId },
        defaults: { points: 0, totalContentCompleted: 0, totalModulesCompleted: 0, totalCoursesCompleted: 0 }
      });

      await studentPoints.update({
        points: studentPoints.points + pointsAwarded,
        totalContentCompleted: studentPoints.totalContentCompleted + 1
      });
    }

    // Update overall course progress
    await updateCourseProgress(parseInt(enrollmentId));

    res.json({ success: true, progress, pointsAwarded });
  } catch (error) {
    console.error('Mark content complete error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Helper function to update course progress and award points
const updateCourseProgress = async (enrollmentId) => {
  try {
    const { StudentPoints } = require('../models');
    
    const enrollment = await CourseEnrollment.findByPk(enrollmentId, {
      include: [
        {
          model: Course,
          as: 'course',
          include: [
            {
              model: CourseModule,
              as: 'modules',
              include: [
                {
                  model: CourseContent,
                  as: 'contents'
                }
              ]
            }
          ]
        }
      ]
    });

    if (!enrollment) return;

    const totalContents = enrollment.course.modules.reduce((total, module) => {
      return total + (module.contents ? module.contents.length : 0);
    }, 0);

    const completedContents = await CourseProgress.count({
      where: { enrollmentId, completed: true }
    });

    const progressPercentage = totalContents > 0 ? (completedContents / totalContents) * 100 : 0;
    const wasCompleted = enrollment.progress === 100;
    const isNowCompleted = progressPercentage === 100;

    await enrollment.update({
      progress: progressPercentage,
      completedAt: isNowCompleted ? new Date() : null
    });

    // Award points for course completion
    if (!wasCompleted && isNowCompleted) {
      const [studentPoints] = await StudentPoints.findOrCreate({
        where: { studentId: enrollment.studentId || 1 },
        defaults: { points: 0, totalContentCompleted: 0, totalModulesCompleted: 0, totalCoursesCompleted: 0 }
      });

      await studentPoints.update({
        points: studentPoints.points + 100, // 100 points for course completion
        totalCoursesCompleted: studentPoints.totalCoursesCompleted + 1
      });
    }
  } catch (error) {
    console.error('Update course progress error:', error);
  }
};

// Student: Add Comment
const addComment = async (req, res) => {
  try {
    const { contentId } = req.params;
    const { comment, parentId } = req.body;
    const studentId = req.user?.id || 1; // Default student ID

    const courseComment = await CourseComment.create({
      contentId: parseInt(contentId),
      studentId,
      comment,
      parentId: parentId ? parseInt(parentId) : null,
      isAdminReply: false
    });

    res.status(201).json({ success: true, comment: courseComment });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Reply to Comment
const replyToComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { reply } = req.body;
    const adminId = req.user?.id || 1; // Default admin ID

    const parentComment = await CourseComment.findByPk(parseInt(commentId));
    if (!parentComment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const adminReply = await CourseComment.create({
      contentId: parentComment.contentId,
      studentId: adminId,
      comment: reply,
      parentId: parseInt(commentId),
      isAdminReply: true
    });

    res.status(201).json({ success: true, reply: adminReply });
  } catch (error) {
    console.error('Reply to comment error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Comments for Content
const getContentComments = async (req, res) => {
  try {
    const { contentId } = req.params;

    const comments = await CourseComment.findAll({
      where: { contentId: parseInt(contentId), parentId: null },
      include: [
        {
          model: CourseComment,
          as: 'replies'
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({ success: true, comments });
  } catch (error) {
    console.error('Get content comments error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Check Module Completion and Unlock Next
const checkModuleCompletion = async (req, res) => {
  try {
    const { moduleId, enrollmentId } = req.params;
    
    const module = await CourseModule.findByPk(parseInt(moduleId), {
      include: [{
        model: CourseContent,
        as: 'contents'
      }]
    });

    if (!module) {
      return res.status(404).json({ success: false, message: 'Module not found' });
    }

    const totalContents = module.contents.length;
    const completedContents = await CourseProgress.count({
      where: {
        enrollmentId: parseInt(enrollmentId),
        contentId: { [require('sequelize').Op.in]: module.contents.map(c => c.id) },
        completed: true
      }
    });

    const isCompleted = totalContents > 0 && completedContents === totalContents;
    
    // Check if there's a test in this module that needs to be completed
    const hasTest = module.contents.some(content => content.type === 'test');
    const testCompleted = hasTest ? await CourseProgress.findOne({
      where: {
        enrollmentId: parseInt(enrollmentId),
        contentId: { [require('sequelize').Op.in]: module.contents.filter(c => c.type === 'test').map(c => c.id) },
        completed: true
      }
    }) : true;

    const canProgress = isCompleted && (testCompleted || !hasTest);

    res.json({ 
      success: true, 
      moduleCompleted: isCompleted,
      canProgressToNext: canProgress,
      completedContents,
      totalContents,
      hasTest,
      testCompleted: !!testCompleted
    });
  } catch (error) {
    console.error('Check module completion error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Student: Toggle Bookmark
const toggleBookmark = async (req, res) => {
  try {
    const { contentId } = req.params;
    const { enrollmentId } = req.body;

    const [progress] = await CourseProgress.findOrCreate({
      where: { enrollmentId: parseInt(enrollmentId), contentId: parseInt(contentId) },
      defaults: { bookmarked: true }
    });

    await progress.update({ bookmarked: !progress.bookmarked });

    res.json({ success: true, bookmarked: progress.bookmarked });
  } catch (error) {
    console.error('Toggle bookmark error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Course Analytics
const getCourseAnalytics = async (req, res) => {
  try {
    const { courseId } = req.params;

    const enrollmentCount = await CourseEnrollment.count({
      where: { courseId: parseInt(courseId) }
    });

    const completionCount = await CourseEnrollment.count({
      where: { 
        courseId: parseInt(courseId), 
        completedAt: { [require('sequelize').Op.not]: null } 
      }
    });

    // Get average progress
    const enrollments = await CourseEnrollment.findAll({
      where: { courseId: parseInt(courseId) },
      attributes: ['progress']
    });

    const averageProgress = enrollments.length > 0 
      ? enrollments.reduce((sum, e) => sum + (e.progress || 0), 0) / enrollments.length 
      : 0;

    // Get active students (those who made progress in last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const activeStudents = await CourseProgress.count({
      distinct: true,
      col: 'enrollmentId',
      where: {
        completedAt: {
          [require('sequelize').Op.gte]: sevenDaysAgo
        }
      },
      include: [{
        model: CourseEnrollment,
        as: 'enrollment',
        where: { courseId: parseInt(courseId) }
      }]
    });

    // Get content engagement stats
    const course = await Course.findByPk(parseInt(courseId), {
      include: [{
        model: CourseModule,
        as: 'modules',
        include: [{
          model: CourseContent,
          as: 'contents'
        }]
      }]
    });

    const totalContent = course?.modules?.reduce((total, module) => 
      total + (module.contents?.length || 0), 0) || 0;

    res.json({
      success: true,
      analytics: {
        enrollments: enrollmentCount,
        completions: completionCount,
        completionRate: enrollmentCount > 0 ? Math.round((completionCount / enrollmentCount) * 100) : 0,
        averageProgress: Math.round(averageProgress),
        activeStudents,
        totalContent,
        modules: course?.modules?.length || 0
      }
    });
  } catch (error) {
    console.error('Get course analytics error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Dashboard Statistics
const getDashboardStats = async (req, res) => {
  try {
    const totalCourses = await Course.count();
    const publishedCourses = await Course.count({ where: { isPublished: true } });
    const totalEnrollments = await CourseEnrollment.count();
    const totalCompletions = await CourseEnrollment.count({
      where: { completedAt: { [require('sequelize').Op.not]: null } }
    });

    // Get recent activity
    const recentEnrollments = await CourseEnrollment.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']],
      include: [{
        model: Course,
        as: 'course',
        attributes: ['title']
      }]
    });

    res.json({
      success: true,
      stats: {
        totalCourses,
        publishedCourses,
        draftCourses: totalCourses - publishedCourses,
        totalEnrollments,
        totalCompletions,
        completionRate: totalEnrollments > 0 ? Math.round((totalCompletions / totalEnrollments) * 100) : 0,
        recentEnrollments
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Duplicate Course
const duplicateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const originalCourse = await Course.findByPk(parseInt(id), {
      include: [{
        model: CourseModule,
        as: 'modules',
        include: [{
          model: CourseContent,
          as: 'contents'
        }]
      }]
    });

    if (!originalCourse) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Create duplicate course
    const duplicatedCourse = await Course.create({
      title: `${originalCourse.title} (Copy)`,
      description: originalCourse.description,
      category: originalCourse.category,
      difficulty: originalCourse.difficulty,
      language: originalCourse.language,
      estimatedDuration: originalCourse.estimatedDuration,
      createdBy: req.user?.id || 1,
      isPublished: false
    });

    // Duplicate modules and content
    for (const module of originalCourse.modules || []) {
      const duplicatedModule = await CourseModule.create({
        courseId: duplicatedCourse.id,
        title: module.title,
        description: module.description,
        orderIndex: module.orderIndex
      });

      for (const content of module.contents || []) {
        await CourseContent.create({
          moduleId: duplicatedModule.id,
          title: content.title,
          type: content.type,
          content: content.content,
          videoUrl: content.videoUrl,
          orderIndex: content.orderIndex,
          duration: content.duration,
          testId: content.testId
        });
      }
    }

    res.json({ success: true, course: duplicatedCourse });
  } catch (error) {
    console.error('Duplicate course error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Course Recommendations
const getCourseRecommendations = async (req, res) => {
  try {
    const studentId = req.user?.id || 1;
    
    // Get student's enrolled courses to understand preferences
    const enrolledCourses = await CourseEnrollment.findAll({
      where: { studentId },
      include: [{
        model: Course,
        as: 'course',
        attributes: ['category', 'difficulty']
      }]
    });
    
    const enrolledCategories = [...new Set(enrolledCourses.map(e => e.course.category))];
    const enrolledCourseIds = enrolledCourses.map(e => e.course.id);
    
    // Find recommended courses based on:
    // 1. Same categories as enrolled courses
    // 2. Popular courses (high enrollment)
    // 3. Recently published courses
    const recommendations = await Course.findAll({
      where: {
        isPublished: true,
        id: { [require('sequelize').Op.notIn]: enrolledCourseIds }
      },
      include: [{
        model: CourseEnrollment,
        as: 'enrollments',
        attributes: []
      }],
      attributes: {
        include: [
          [require('sequelize').fn('COUNT', require('sequelize').col('enrollments.id')), 'enrollmentCount']
        ]
      },
      group: ['Course.id'],
      order: [
        [require('sequelize').literal('CASE WHEN category IN (\'' + enrolledCategories.join('\',\'') + '\') THEN 0 ELSE 1 END')],
        [require('sequelize').fn('COUNT', require('sequelize').col('enrollments.id')), 'DESC'],
        ['publishDate', 'DESC']
      ],
      limit: 6
    });
    
    res.json({ success: true, recommendations });
  } catch (error) {
    console.error('Get course recommendations error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Course Enrollments
const getCourseEnrollments = async (req, res) => {
  try {
    const { courseId } = req.params;

    const enrollments = await CourseEnrollment.findAll({
      where: { courseId: parseInt(courseId) },
      order: [['enrolledAt', 'DESC']]
    });

    res.json({
      success: true,
      enrollments
    });
  } catch (error) {
    console.error('Get course enrollments error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch enrollments' });
  }
};

module.exports = {
  createCourse,
  getAllCourses,
  getPublishedCourses,
  updateCourse,
  deleteCourse,
  addModule,
  addContent,
  enrollCourse,
  getEnrolledCourses,
  markContentComplete,
  addComment,
  replyToComment,
  getContentComments,
  toggleBookmark,
  getCourseAnalytics,
  checkModuleCompletion,
  getDashboardStats,
  duplicateCourse,
  getCourseRecommendations,
  getCourseEnrollments
};