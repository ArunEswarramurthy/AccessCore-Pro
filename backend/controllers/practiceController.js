const { PracticeSection, Subtitle, Topic, Question } = require('../models');
const path = require('path');
const fs = require('fs');
const XLSX = require('xlsx');

exports.getAllSections = async (req, res) => {
  try {
    const sections = await PracticeSection.findAll({
      include: [{
        model: Subtitle,
        as: 'subtitles',
        include: [{
          model: Topic,
          as: 'topics'
        }]
      }],
      order: [['createdAt', 'DESC']]
    });
    
    res.json({ success: true, data: sections });
  } catch (error) {
    console.error('Error fetching sections:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch sections' });
  }
};

exports.createSection = async (req, res) => {
  try {
    const { title, subtitles } = req.body;
    const files = req.files || [];
    
    if (!title || !subtitles) {
      return res.status(400).json({ success: false, error: 'Title and subtitles are required' });
    }

    const parsedSubtitles = typeof subtitles === 'string' ? JSON.parse(subtitles) : subtitles;
    
    // Create section
    const section = await PracticeSection.create({ title });
    
    let fileIndex = 0;
    
    // Create subtitles and topics
    for (const sub of parsedSubtitles) {
      const subtitle = await Subtitle.create({
        subtitle: sub.subtitle,
        sectionId: section.id
      });
      
      for (const topic of sub.topics) {
        const topicData = {
          name: topic.name,
          type: topic.type,
          subtitleId: subtitle.id
        };
        
        // Handle file upload
        if (files[fileIndex]) {
          topicData.filePath = files[fileIndex].path;
          
          // If it's an MCQ file, parse and store questions
          if (topic.type === 'MCQ' && files[fileIndex].mimetype.includes('sheet')) {
            await this.parseAndStoreQuestions(files[fileIndex].path, subtitle.id, topic.name);
          }
          
          fileIndex++;
        }
        
        await Topic.create(topicData);
      }
    }
    
    // Fetch the complete section with associations
    const completeSection = await PracticeSection.findByPk(section.id, {
      include: [{
        model: Subtitle,
        as: 'subtitles',
        include: [{
          model: Topic,
          as: 'topics'
        }]
      }]
    });
    
    res.json({ success: true, data: completeSection, message: 'Section created successfully' });
  } catch (error) {
    console.error('Error creating section:', error);
    res.status(500).json({ success: false, error: 'Failed to create section' });
  }
};

exports.deleteSection = async (req, res) => {
  try {
    const { id } = req.params;
    
    const section = await PracticeSection.findByPk(id, {
      include: [{
        model: Subtitle,
        as: 'subtitles',
        include: [{
          model: Topic,
          as: 'topics'
        }]
      }]
    });
    
    if (!section) {
      return res.status(404).json({ success: false, error: 'Section not found' });
    }
    
    // Delete associated files
    for (const subtitle of section.subtitles) {
      for (const topic of subtitle.topics) {
        if (topic.filePath && fs.existsSync(topic.filePath)) {
          fs.unlinkSync(topic.filePath);
        }
      }
    }
    
    await section.destroy();
    
    res.json({ success: true, message: 'Section deleted successfully' });
  } catch (error) {
    console.error('Error deleting section:', error);
    res.status(500).json({ success: false, error: 'Failed to delete section' });
  }
};

exports.downloadFile = async (req, res) => {
  try {
    const { path: filePath } = req.query;
    
    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, error: 'File not found' });
    }
    
    const fileName = path.basename(filePath);
    res.download(filePath, fileName);
  } catch (error) {
    console.error('Error downloading file:', error);
    res.status(500).json({ success: false, error: 'Failed to download file' });
  }
};

exports.getTopicQuestions = async (req, res) => {
  try {
    const { topicId } = req.params;
    
    const topic = await Topic.findByPk(topicId, {
      include: [{
        model: Question,
        as: 'questions'
      }]
    });
    
    if (!topic) {
      return res.status(404).json({ success: false, error: 'Topic not found' });
    }
    
    res.json({ success: true, questions: topic.questions || [] });
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch questions' });
  }
};

exports.getTopicData = async (req, res) => {
  try {
    const { topicId } = req.params;
    
    const topic = await Topic.findByPk(topicId, {
      include: [{
        model: Subtitle,
        as: 'subtitle',
        include: [{
          model: PracticeSection,
          as: 'practiceSection'
        }]
      }]
    });
    
    if (!topic) {
      return res.status(404).json({ success: false, error: 'Topic not found' });
    }
    
    res.json({ success: true, topic });
  } catch (error) {
    console.error('Error fetching topic data:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch topic data' });
  }
};

exports.startPracticeTest = async (req, res) => {
  try {
    const { topicId } = req.params;
    const { studentId } = req.body;
    
    const topic = await Topic.findByPk(topicId, {
      include: [{
        model: Question,
        as: 'questions'
      }, {
        model: Subtitle,
        as: 'subtitle',
        include: [{
          model: PracticeSection,
          as: 'practiceSection'
        }]
      }]
    });
    
    if (!topic) {
      return res.status(404).json({ success: false, error: 'Topic not found' });
    }
    
    if (!topic.questions || topic.questions.length === 0) {
      return res.status(400).json({ success: false, error: 'No questions available for this topic' });
    }
    
    // Shuffle questions for practice
    const shuffledQuestions = topic.questions.sort(() => Math.random() - 0.5);
    
    res.json({ 
      success: true, 
      topic: {
        id: topic.id,
        name: topic.name,
        type: topic.type,
        section: topic.subtitle?.practiceSection?.title,
        subtitle: topic.subtitle?.subtitle
      },
      questions: shuffledQuestions.map(q => ({
        id: q.id,
        question: q.question,
        optionA: q.optionA,
        optionB: q.optionB,
        optionC: q.optionC,
        optionD: q.optionD
      }))
    });
  } catch (error) {
    console.error('Error starting practice test:', error);
    res.status(500).json({ success: false, error: 'Failed to start practice test' });
  }
};

exports.submitPracticeTest = async (req, res) => {
  try {
    const { topicId, studentId, answers, timeTaken } = req.body;
    
    if (!topicId || !studentId || !answers) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }
    
    const topic = await Topic.findByPk(topicId, {
      include: [{
        model: Question,
        as: 'questions'
      }]
    });
    
    if (!topic) {
      return res.status(404).json({ success: false, error: 'Topic not found' });
    }
    
    // Calculate score
    let correctAnswers = 0;
    const totalQuestions = topic.questions.length;
    const detailedResults = [];
    
    for (const question of topic.questions) {
      const userAnswer = answers[question.id];
      const isCorrect = userAnswer === question.correctAnswer;
      
      if (isCorrect) correctAnswers++;
      
      detailedResults.push({
        questionId: question.id,
        question: question.question,
        userAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        explanation: question.explanation
      });
    }
    
    const percentage = Math.round((correctAnswers / totalQuestions) * 100);
    
    // Save practice result
    const { PracticeResult } = require('../models');
    const practiceResult = await PracticeResult.create({
      student_id: studentId,
      topic_id: topicId,
      score: correctAnswers,
      total_questions: totalQuestions,
      percentage,
      time_taken: timeTaken || 0,
      answers: JSON.stringify(answers),
      detailed_results: JSON.stringify(detailedResults)
    });
    
    res.json({
      success: true,
      result: {
        id: practiceResult.id,
        score: correctAnswers,
        totalQuestions,
        percentage,
        timeTaken,
        detailedResults
      }
    });
  } catch (error) {
    console.error('Error submitting practice test:', error);
    res.status(500).json({ success: false, error: 'Failed to submit practice test' });
  }
};

exports.getPracticeResults = async (req, res) => {
  try {
    const { studentId } = req.params;
    
    const { PracticeResult } = require('../models');
    const results = await PracticeResult.findAll({
      where: { student_id: studentId },
      include: [{
        model: Topic,
        as: 'topic',
        include: [{
          model: Subtitle,
          as: 'subtitle',
          include: [{
            model: PracticeSection,
            as: 'practiceSection'
          }]
        }]
      }],
      order: [['completed_at', 'DESC']]
    });
    
    res.json({ success: true, results });
  } catch (error) {
    console.error('Error fetching practice results:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch practice results' });
  }
};

// Helper function to parse Excel and store questions
exports.parseAndStoreQuestions = async (filePath, subtitleId, topicName) => {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);
    
    // Find or create topic
    let topic = await Topic.findOne({ 
      where: { name: topicName, subtitleId } 
    });
    
    if (!topic) {
      topic = await Topic.create({
        name: topicName,
        type: 'MCQ',
        subtitleId,
        filePath
      });
    }
    
    // Parse and store questions
    for (const row of data) {
      if (row.Question && row['Option A'] && row['Correct Answer']) {
        await Question.create({
          question: row.Question,
          optionA: row['Option A'],
          optionB: row['Option B'] || '',
          optionC: row['Option C'] || '',
          optionD: row['Option D'] || '',
          correctAnswer: row['Correct Answer'],
          explanation: row.Explanation || '',
          topicId: topic.id
        });
      }
    }
  } catch (error) {
    console.error('Error parsing Excel file:', error);
    throw error;
  }
};

exports.getStudentDashboard = async (req, res) => {
  try {
    const { studentId } = req.params;
    
    // Mock data for testing - replace with real DB queries when data exists
    const mockData = {
      scheduledTests: [
        {
          testId: 'TEST001',
          name: 'Programming Fundamentals',
          description: 'Basic programming concepts',
          testDate: '2024-01-20',
          startTime: '10:00:00',
          windowTime: 180
        },
        {
          testId: 'TEST002', 
          name: 'Data Structures',
          description: 'Arrays, linked lists, stacks',
          testDate: '2024-01-25',
          startTime: '14:00:00',
          windowTime: 120
        },
        {
          testId: 'TEST003',
          name: 'Algorithms',
          description: 'Sorting and searching algorithms',
          testDate: '2024-01-30',
          startTime: '09:00:00',
          windowTime: 150
        }
      ],
      completedTests: [
        {
          testId: 'TEST100',
          name: 'C Programming Basics',
          score: 85,
          maxScore: 100,
          percentage: 85,
          completedAt: '2024-01-15T10:30:00Z'
        },
        {
          testId: 'TEST101',
          name: 'Database Concepts',
          score: 92,
          maxScore: 100,
          percentage: 92,
          completedAt: '2024-01-12T14:45:00Z'
        }
      ],
      practiceResults: [
        {
          topicName: 'Variables and Data Types',
          score: 90,
          totalQuestions: 10,
          correctAnswers: 9,
          percentage: 90,
          completedAt: '2024-01-18T16:20:00Z'
        }
      ]
    };

    res.json({
      success: true,
      data: mockData
    });
  } catch (error) {
    console.error('Error fetching student dashboard:', error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};