const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Analyze student answers and provide intelligent feedback
exports.analyzeStudentResponse = async (req, res) => {
  try {
    const { question, studentAnswer, correctAnswer, explanation } = req.body;
    
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `
    Analyze this student's response and provide personalized feedback:
    
    Question: ${question}
    Correct Answer: ${correctAnswer}
    Student's Answer: ${studentAnswer}
    Explanation: ${explanation}
    
    Provide:
    1. Brief feedback on their answer
    2. Learning suggestions
    3. Related concepts to study
    4. Difficulty level assessment
    
    Keep response under 200 words and encouraging.
    `;
    
    const result = await model.generateContent(prompt);
    const feedback = result.response.text();
    
    res.json({ success: true, feedback });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Generate personalized study plan
exports.generateStudyPlan = async (req, res) => {
  try {
    const { studentPerformance, weakAreas, timeAvailable } = req.body;
    
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `
    Create a personalized study plan:
    
    Performance Data: ${JSON.stringify(studentPerformance)}
    Weak Areas: ${weakAreas.join(', ')}
    Available Time: ${timeAvailable} hours/week
    
    Generate a structured weekly study plan with:
    1. Priority topics
    2. Time allocation
    3. Recommended resources
    4. Practice schedule
    `;
    
    const result = await model.generateContent(prompt);
    const studyPlan = result.response.text();
    
    res.json({ success: true, studyPlan });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};