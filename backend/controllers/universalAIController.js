const axios = require('axios');

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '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';

exports.universalChat = async (req, res) => {
  try {
    const { message, context = 'learning' } = req.body;
    
    const prompt = `You are an expert AI tutor and learning assistant. You can help with any academic subject including:
    - Programming (Java, Python, JavaScript, C++, etc.)
    - Mathematics (Algebra, Calculus, Statistics, etc.)
    - Science (Physics, Chemistry, Biology, etc.)
    - Computer Science concepts
    - Study techniques and exam preparation
    - Problem solving and debugging
    
    Student Question: ${message}
    Context: ${context}
    
    Provide a helpful, clear, and educational response. Be encouraging and supportive. If it's a coding question, provide examples. If it's a concept, explain it simply with examples.
    
    Keep your response under 200 words and make it engaging.`;

    try {
      // Try OpenRouter first
      const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
        model: 'openai/gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 300
      }, {
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 15000
      });

      const aiResponse = response.data.choices[0].message.content;
      
      res.json({
        success: true,
        response: aiResponse,
        source: 'openrouter',
        timestamp: new Date().toISOString()
      });
    } catch (openrouterError) {
      console.log('OpenRouter unavailable, using fallback response...');
      // Fallback responses based on keywords
      const lowerMessage = message.toLowerCase();
      let fallbackResponse = "I'm here to help with your studies! ";
      
      if (lowerMessage.includes('java')) {
        fallbackResponse += "Java is a powerful object-oriented programming language. Key concepts include classes, objects, inheritance, and polymorphism. Would you like me to explain any specific Java topic?";
      } else if (lowerMessage.includes('python')) {
        fallbackResponse += "Python is great for beginners! It has simple syntax and powerful libraries. Key concepts: variables, functions, loops, and data structures like lists and dictionaries.";
      } else if (lowerMessage.includes('javascript')) {
        fallbackResponse += "JavaScript powers web development! Learn about variables, functions, DOM manipulation, and modern features like arrow functions and async/await.";
      } else if (lowerMessage.includes('math')) {
        fallbackResponse += "Mathematics is the foundation of problem-solving! Whether it's algebra, calculus, or statistics, I can help break down complex concepts into simple steps.";
      } else if (lowerMessage.includes('study') || lowerMessage.includes('exam')) {
        fallbackResponse += "Great study tips: 1) Break topics into small chunks, 2) Practice regularly, 3) Teach concepts to others, 4) Use active recall, 5) Take breaks!";
      } else {
        fallbackResponse += "I can help with programming, math, science, study tips, and more! What specific topic would you like to explore?";
      }
      
      res.json({
        success: true,
        response: fallbackResponse,
        source: 'fallback',
        fallback: true,
        timestamp: new Date().toISOString()
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
};