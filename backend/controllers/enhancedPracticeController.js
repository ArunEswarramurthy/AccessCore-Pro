const { PracticeTopic, PracticeQuestion, PracticeResult } = require('../models');
const db = require('../models');
const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

// Admin Controllers
exports.getAllTopics = async (req, res) => {
  try {
    const topics = await PracticeTopic.findAll({
      include: [{
        model: PracticeQuestion,
        as: 'questions',
        attributes: ['id', 'questionType', 'difficulty']
      }],
      order: [['createdAt', 'DESC']]
    });

    const topicsWithStats = topics.map(topic => ({
      ...topic.toJSON(),
      questionCount: topic.questions?.length || 0,
      mcqCount: topic.questions?.filter(q => q.questionType === 'mcq').length || 0,
      codingCount: topic.questions?.filter(q => q.questionType === 'coding').length || 0
    }));

    res.json({ success: true, data: topicsWithStats });
  } catch (error) {
    console.error('Error fetching topics:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch topics' });
  }
};

exports.createTopic = async (req, res) => {
  try {
    const { name, description } = req.body;
    
    if (!name) {
      return res.status(400).json({ success: false, error: 'Topic name is required' });
    }

    const existingTopic = await PracticeTopic.findOne({ where: { name } });
    if (existingTopic) {
      return res.status(400).json({ success: false, error: 'Topic with this name already exists' });
    }

    const topic = await PracticeTopic.create({
      name,
      description,
      createdBy: req.user?.id || 'admin'
    });

    res.json({ success: true, data: topic, message: 'Topic created successfully' });
  } catch (error) {
    console.error('Error creating topic:', error);
    res.status(500).json({ success: false, error: 'Failed to create topic' });
  }
};

exports.updateTopic = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, isActive } = req.body;

    const topic = await PracticeTopic.findByPk(id);
    if (!topic) {
      return res.status(404).json({ success: false, error: 'Topic not found' });
    }

    await topic.update({ name, description, isActive });

    res.json({ success: true, data: topic, message: 'Topic updated successfully' });
  } catch (error) {
    console.error('Error updating topic:', error);
    res.status(500).json({ success: false, error: 'Failed to update topic' });
  }
};

exports.deleteTopic = async (req, res) => {
  try {
    const { id } = req.params;

    const topic = await PracticeTopic.findByPk(id);
    if (!topic) {
      return res.status(404).json({ success: false, error: 'Topic not found' });
    }

    await topic.destroy();

    res.json({ success: true, message: 'Topic deleted successfully' });
  } catch (error) {
    console.error('Error deleting topic:', error);
    res.status(500).json({ success: false, error: 'Failed to delete topic' });
  }
};

exports.uploadQuestions = async (req, res) => {
  try {
    const { topicId } = req.params;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    const topic = await PracticeTopic.findByPk(topicId);
    if (!topic) {
      return res.status(404).json({ success: false, error: 'Topic not found' });
    }

    const workbook = XLSX.readFile(file.path);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    let successCount = 0;
    let errorCount = 0;
    const errors = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      try {
        if (!row.Question || !row['Correct Answer']) {
          errors.push(`Row ${i + 2}: Missing required fields`);
          errorCount++;
          continue;
        }

        const questionData = {
          topicId: parseInt(topicId),
          question: row.Question,
          questionType: row.Type?.toLowerCase() === 'coding' ? 'coding' : 'mcq',
          correctAnswer: row['Correct Answer'],
          explanation: row.Explanation || '',
          difficulty: ['easy', 'medium', 'hard'].includes(row.Difficulty?.toLowerCase()) 
            ? row.Difficulty.toLowerCase() : 'medium'
        };

        if (questionData.questionType === 'mcq') {
          questionData.options = JSON.stringify({
            A: row['Option A'] || '',
            B: row['Option B'] || '',
            C: row['Option C'] || '',
            D: row['Option D'] || ''
          });
        } else {
          questionData.testCases = row['Test Cases'] || '';
          questionData.constraints = row.Constraints || '';
        }

        await PracticeQuestion.create(questionData);
        successCount++;
      } catch (error) {
        errors.push(`Row ${i + 2}: ${error.message}`);
        errorCount++;
      }
    }

    // Clean up uploaded file
    fs.unlinkSync(file.path);

    res.json({
      success: true,
      message: `Upload completed. ${successCount} questions added successfully.`,
      stats: { successCount, errorCount, errors: errors.slice(0, 10) }
    });
  } catch (error) {
    console.error('Error uploading questions:', error);
    res.status(500).json({ success: false, error: 'Failed to upload questions' });
  }
};

exports.addQuestion = async (req, res) => {
  try {
    const { topicId } = req.params;
    const { question, questionType, options, correctAnswer, explanation, difficulty, testCases, constraints } = req.body;

    if (!question || !correctAnswer) {
      return res.status(400).json({ success: false, error: 'Question and correct answer are required' });
    }

    const topic = await PracticeTopic.findByPk(topicId);
    if (!topic) {
      return res.status(404).json({ success: false, error: 'Topic not found' });
    }

    const questionData = {
      topicId: parseInt(topicId),
      question,
      questionType: questionType || 'mcq',
      correctAnswer,
      explanation: explanation || '',
      difficulty: difficulty || 'medium'
    };

    if (questionType === 'mcq') {
      questionData.options = typeof options === 'string' ? options : JSON.stringify(options);
    } else {
      questionData.testCases = testCases || '';
      questionData.constraints = constraints || '';
    }

    const newQuestion = await PracticeQuestion.create(questionData);

    res.json({ success: true, data: newQuestion, message: 'Question added successfully' });
  } catch (error) {
    console.error('Error adding question:', error);
    res.status(500).json({ success: false, error: 'Failed to add question' });
  }
};

exports.getTopicQuestions = async (req, res) => {
  try {
    const { topicId } = req.params;

    const topic = await PracticeTopic.findByPk(topicId, {
      include: [{
        model: PracticeQuestion,
        as: 'questions',
        order: [['createdAt', 'DESC']]
      }]
    });

    if (!topic) {
      return res.status(404).json({ success: false, error: 'Topic not found' });
    }

    res.json({ success: true, data: topic });
  } catch (error) {
    console.error('Error fetching topic questions:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch questions' });
  }
};

exports.updateQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    const updateData = req.body;

    const question = await PracticeQuestion.findByPk(questionId);
    if (!question) {
      return res.status(404).json({ success: false, error: 'Question not found' });
    }

    if (updateData.options && typeof updateData.options !== 'string') {
      updateData.options = JSON.stringify(updateData.options);
    }

    await question.update(updateData);

    res.json({ success: true, data: question, message: 'Question updated successfully' });
  } catch (error) {
    console.error('Error updating question:', error);
    res.status(500).json({ success: false, error: 'Failed to update question' });
  }
};

exports.deleteQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;

    const question = await PracticeQuestion.findByPk(questionId);
    if (!question) {
      return res.status(404).json({ success: false, error: 'Question not found' });
    }

    await question.destroy();

    res.json({ success: true, message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Error deleting question:', error);
    res.status(500).json({ success: false, error: 'Failed to delete question' });
  }
};

// Student Controllers
exports.getStudentTopics = async (req, res) => {
  try {
    const topics = await PracticeTopic.findAll({
      include: [{
        model: PracticeQuestion,
        as: 'questions',
        attributes: ['id', 'questionType', 'difficulty']
      }],
      order: [['name', 'ASC']]
    });

    const topicsWithStats = topics.map(topic => ({
      id: topic.id,
      name: topic.name,
      description: topic.description,
      questionCount: topic.questions?.length || 0,
      mcqCount: topic.questions?.filter(q => q.questionType === 'mcq').length || 0,
      codingCount: topic.questions?.filter(q => q.questionType === 'coding').length || 0,
      difficulties: {
        easy: topic.questions?.filter(q => q.difficulty === 'easy').length || 0,
        medium: topic.questions?.filter(q => q.difficulty === 'medium').length || 0,
        hard: topic.questions?.filter(q => q.difficulty === 'hard').length || 0
      }
    }));

    res.json({ success: true, data: topicsWithStats });
  } catch (error) {
    console.error('Error fetching student topics:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch topics' });
  }
};

exports.startPracticeTest = async (req, res) => {
  try {
    const { topicId } = req.params;
    const { questionCount, difficulty } = req.body;

    const topic = await PracticeTopic.findByPk(topicId);
    if (!topic) {
      return res.status(404).json({ success: false, error: 'Topic not found' });
    }

    let whereClause = { topicId };
    if (difficulty && difficulty !== 'all') {
      whereClause.difficulty = difficulty;
    }

    const questions = await PracticeQuestion.findAll({
      where: whereClause,
      order: [['createdAt', 'DESC']]
    });

    if (questions.length === 0) {
      return res.status(400).json({ success: false, error: 'No questions available for this topic' });
    }

    // Shuffle and limit questions
    const shuffledQuestions = questions.sort(() => Math.random() - 0.5);
    const selectedQuestions = shuffledQuestions.slice(0, questionCount || questions.length);

    const practiceQuestions = selectedQuestions.map(q => {
      const questionData = {
        id: q.id,
        question: q.question,
        questionType: q.questionType,
        difficulty: q.difficulty
      };

      if (q.questionType === 'mcq') {
        const options = JSON.parse(q.options || '{}');
        questionData.options = options;
      } else {
        questionData.constraints = q.constraints;
      }

      return questionData;
    });

    res.json({
      success: true,
      data: {
        topic: {
          id: topic.id,
          name: topic.name,
          description: topic.description
        },
        questions: practiceQuestions,
        totalQuestions: selectedQuestions.length
      }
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

    const topic = await PracticeTopic.findByPk(topicId);
    if (!topic) {
      return res.status(404).json({ success: false, error: 'Topic not found' });
    }

    // Get questions with correct answers
    const questionIds = Object.keys(answers);
    const questions = await PracticeQuestion.findAll({
      where: { id: questionIds }
    });

    let correctAnswers = 0;
    const totalQuestions = questions.length;
    const detailedResults = [];

    for (const question of questions) {
      const userAnswer = answers[question.id];
      const isCorrect = userAnswer === question.correctAnswer;

      if (isCorrect) correctAnswers++;

      detailedResults.push({
        questionId: question.id,
        question: question.question,
        userAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        explanation: question.explanation,
        difficulty: question.difficulty
      });
    }

    const percentage = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

    // Save practice result
    const practiceResult = await PracticeResult.create({
      studentId,
      topicId,
      score: correctAnswers,
      totalQuestions,
      timeTaken: timeTaken || 0,
      answers: JSON.stringify(answers),
      detailedResults: JSON.stringify(detailedResults)
    });

    res.json({
      success: true,
      data: {
        id: practiceResult.id,
        score: correctAnswers,
        totalQuestions,
        percentage,
        timeTaken,
        detailedResults,
        topic: {
          id: topic.id,
          name: topic.name
        }
      }
    });
  } catch (error) {
    console.error('Error submitting practice test:', error);
    res.status(500).json({ success: false, error: 'Failed to submit practice test' });
  }
};

exports.getPracticeHistory = async (req, res) => {
  try {
    const { studentId } = req.params;

    const results = await PracticeResult.findAll({
      where: { studentId },
      include: [{
        model: PracticeTopic,
        as: 'practiceTopic',
        attributes: ['id', 'name', 'description']
      }],
      order: [['createdAt', 'DESC']],
      limit: 50
    });

    const history = results.map(result => ({
      id: result.id,
      topic: result.practiceTopic.name,
      score: `${result.score}/${result.totalQuestions}`,
      percentage: `${Math.round((result.score / result.totalQuestions) * 100)}%`,
      timeTaken: result.timeTaken,
      completedAt: result.createdAt,
      difficulty: 'mixed' // Can be enhanced based on questions attempted
    }));

    res.json({ success: true, data: history });
  } catch (error) {
    console.error('Error fetching practice history:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch practice history' });
  }
};

exports.getPracticeResult = async (req, res) => {
  try {
    const { resultId } = req.params;

    const result = await PracticeResult.findByPk(resultId, {
      include: [{
        model: PracticeTopic,
        as: 'practiceTopic',
        attributes: ['id', 'name', 'description']
      }]
    });

    if (!result) {
      return res.status(404).json({ success: false, error: 'Result not found' });
    }

    const detailedResults = JSON.parse(result.detailedResults || '[]');

    res.json({
      success: true,
      data: {
        id: result.id,
        topic: result.practiceTopic,
        score: result.score,
        totalQuestions: result.totalQuestions,
        percentage: Math.round((result.score / result.totalQuestions) * 100),
        timeTaken: result.timeTaken,
        completedAt: result.createdAt,
        detailedResults
      }
    });
  } catch (error) {
    console.error('Error fetching practice result:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch practice result' });
  }
};

// Analytics
exports.getPracticeAnalytics = async (req, res) => {
  try {
    const { studentId } = req.params;

    const results = await PracticeResult.findAll({
      where: { studentId },
      include: [{
        model: PracticeTopic,
        as: 'practiceTopic',
        attributes: ['name']
      }],
      order: [['completedAt', 'DESC']]
    });

    const analytics = {
      totalTests: results.length,
      averageScore: results.length > 0 ? 
        Math.round(results.reduce((sum, r) => sum + Math.round((r.score / r.totalQuestions) * 100), 0) / results.length) : 0,
      totalTimeSpent: results.reduce((sum, r) => sum + (r.timeTaken || 0), 0),
      topicPerformance: {},
      recentActivity: results.slice(0, 10).map(r => ({
        topic: r.practiceTopic.name,
        score: Math.round((r.score / r.totalQuestions) * 100),
        date: r.createdAt
      }))
    };

    // Calculate topic-wise performance
    results.forEach(result => {
      const topicName = result.practiceTopic.name;
      if (!analytics.topicPerformance[topicName]) {
        analytics.topicPerformance[topicName] = {
          attempts: 0,
          averageScore: 0,
          bestScore: 0,
          totalScore: 0
        };
      }
      
      const perf = analytics.topicPerformance[topicName];
      const resultPercentage = Math.round((result.score / result.totalQuestions) * 100);
      perf.attempts++;
      perf.totalScore += resultPercentage;
      perf.averageScore = Math.round(perf.totalScore / perf.attempts);
      perf.bestScore = Math.max(perf.bestScore, resultPercentage);
    });

    res.json({ success: true, data: analytics });
  } catch (error) {
    console.error('Error fetching practice analytics:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch analytics' });
  }
};