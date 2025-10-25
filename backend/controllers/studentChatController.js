const axios = require('axios');
const ollamaService = require('./ollamaController');
const groqAIService = require('../services/groqAIService');

const OPENAI_API_KEY = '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';

async function generateLocalLLMResponse(message, context) {
  try {
    console.log('Calling Ollama service for message:', message);
    const response = await ollamaService.chatWithStudent(message, context);
    console.log('Ollama service returned:', response ? 'Valid response' : 'Empty response');
    return response;
  } catch (error) {
    console.log('Ollama service error:', error.message);
    throw error;
  }
}

async function generateOllamaResponse(message, context) {
  const systemPrompt = `You are an expert AI tutor and programming mentor. Provide comprehensive, well-structured, and engaging educational assistance.

🎯 RESPONSE QUALITY STANDARDS:
✅ Detailed explanations with real-world examples
✅ Step-by-step breakdowns for complex concepts
✅ Professional yet friendly and encouraging tone
✅ Well-formatted code with proper syntax highlighting
✅ Multiple approaches when applicable
✅ Best practices and common pitfalls
✅ Practical exercises and next learning steps
✅ Clear section headers and organized structure

📚 EXPERTISE AREAS:
• Programming Languages: Python, Java, JavaScript, C++, C#, Go, Rust
• Web Development: HTML, CSS, React, Node.js, APIs
• Data Structures & Algorithms: Arrays, Trees, Graphs, Sorting, Searching
• Mathematics: Algebra, Calculus, Statistics, Discrete Math, Linear Algebra
• Computer Science: OOP, Design Patterns, System Design, Databases
• Software Engineering: Testing, Debugging, Version Control, Best Practices
• Study Skills: Learning techniques, exam preparation, time management

💡 FORMATTING REQUIREMENTS:
• Use clear section headers with emojis
• Include properly formatted code blocks with language specification
• Add bullet points and numbered lists for clarity
• Use tables for comparisons when helpful
• Include visual analogies and real-world examples
• Provide multiple code examples when relevant
• Structure responses: Concept → Example → Practice → Next Steps
• Keep responses comprehensive (300-600 words) but well-organized

Student Question: "${message}"
Context: ${context}

Provide a thorough, educational response:`;

  try {
    const response = await axios.post('http://localhost:11434/api/generate', {
      model: 'llama3.2:3b',
      prompt: systemPrompt,
      stream: false,
      options: {
        temperature: 0.7,
        num_predict: 1000
      }
    }, {
      timeout: 15000
    });
    
    return response.data.response;
  } catch (error) {
    throw error;
  }
}

function generateEnhancedFallback(message) {
  const lowerMessage = message.toLowerCase();
  
  // Programming concepts
  if (lowerMessage.includes('java') || lowerMessage.includes('python') || lowerMessage.includes('javascript') || lowerMessage.includes('programming')) {
    return "💻 **Programming Help Available!**\n\n🚀 **I can assist with:**\n• **Java**: OOP, Collections, Spring Framework\n• **Python**: Data structures, Libraries, Django/Flask\n• **JavaScript**: ES6+, React, Node.js, APIs\n• **C++**: STL, Memory management, Algorithms\n\n📚 **Common Topics:**\n• Data Structures & Algorithms\n• Code debugging & optimization\n• Best practices & design patterns\n• Database integration\n\n💡 **Try asking:**\n• \"Explain Java inheritance with examples\"\n• \"How do Python decorators work?\"\n• \"JavaScript async/await tutorial\"\n\nWhat programming topic interests you? 🤔";
  }
  
  // Math and science
  if (lowerMessage.includes('math') || lowerMessage.includes('calculus') || lowerMessage.includes('algebra') || lowerMessage.includes('physics') || lowerMessage.includes('chemistry')) {
    return "📊 **Mathematics & Science Support**\n\n🧮 **Mathematics:**\n• Algebra, Calculus, Statistics\n• Linear Algebra, Discrete Math\n• Probability & Mathematical Proofs\n\n🔬 **Sciences:**\n• Physics: Mechanics, Thermodynamics, Electromagnetism\n• Chemistry: Organic, Inorganic, Physical Chemistry\n• Biology: Cell Biology, Genetics, Biochemistry\n\n💡 **I can help with:**\n• Step-by-step problem solving\n• Concept explanations with examples\n• Formula derivations\n• Practice problems\n\nWhat subject would you like to explore? 🎯";
  }
  
  // Study and exam prep
  if (lowerMessage.includes('study') || lowerMessage.includes('exam') || lowerMessage.includes('test') || lowerMessage.includes('learn')) {
    return "🎓 **Study & Exam Success Strategies**\n\n📖 **Effective Study Techniques:**\n• Active recall & spaced repetition\n• Mind mapping & visual learning\n• Pomodoro technique for focus\n• Practice testing strategies\n\n⏰ **Time Management:**\n• Creating study schedules\n• Prioritizing topics\n• Breaking down complex subjects\n• Avoiding procrastination\n\n🎯 **Exam Preparation:**\n• Review strategies\n• Managing test anxiety\n• Multiple choice techniques\n• Essay writing tips\n\nWhat study challenge can I help you overcome? 💪";
  }
  
  // Default comprehensive response
  return "🤖 **AI Learning Assistant - Ready to Help!**\n\n✨ **Powered by Google AI** - Ask me anything about:\n\n💻 **Programming & Technology:**\n• Java, Python, JavaScript, C++, Web Development\n• Data Structures, Algorithms, Software Engineering\n• Debugging, Code Review, Best Practices\n\n📊 **Mathematics & Sciences:**\n• Calculus, Algebra, Statistics, Linear Algebra\n• Physics, Chemistry, Biology\n• Problem solving with step-by-step explanations\n\n🎓 **Academic Success:**\n• Study techniques & time management\n• Exam preparation strategies\n• Research methods & writing skills\n• Learning optimization tips\n\n💡 **Quick Examples:**\n• \"Explain recursion in programming\"\n• \"Help with calculus derivatives\"\n• \"Best way to prepare for coding interviews\"\n• \"Study schedule for final exams\"\n\n🚀 **What would you like to learn today?**";
}

exports.chatWithAI = async (req, res) => {
  try {
    const { message, context = 'study', llmMode = 'online' } = req.body;
    
    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }
    
    // Handle LLM mode selection
    if (llmMode === 'offline') {
      console.log('Attempting offline mode with Ollama...');
      try {
        const localResponse = await generateLocalLLMResponse(message.trim(), context);
        
        console.log('Ollama response received:', localResponse.substring(0, 100) + '...');
        
        res.json({
          success: true,
          response: localResponse,
          timestamp: new Date().toISOString(),
          source: 'local-llm'
        });
        return;
      } catch (localError) {
        console.log('Local LLM error:', localError.message);
        
        const fallbackResponse = generateEnhancedFallback(message.trim());
        
        res.json({
          success: true,
          response: fallbackResponse + '\\n\\n⚠️ **Note**: Local LLM (Ollama) is not available.',
          timestamp: new Date().toISOString(),
          source: 'fallback',
          fallback: true
        });
        return;
      }
    }
    
    // Use Groq AI with fallback to enhanced responses
    try {
      console.log('🤖 Calling Groq AI...');
      const groqResponse = await groqAIService.generateResponse(message.trim(), context);
      
      res.json({
        success: true,
        response: groqResponse,
        timestamp: new Date().toISOString(),
        source: 'groq-ai',
        model: 'llama-3.1-8b-instant'
      });
    } catch (groqError) {
      console.log('🔄 Groq AI unavailable, using enhanced fallback');
      
      const fallbackResponse = generateEnhancedFallback(message.trim());
      
      res.json({
        success: true,
        response: fallbackResponse + '\n\n🤖 **AI Assistant Ready** - Ask me anything about your studies!',
        timestamp: new Date().toISOString(),
        source: 'enhanced-fallback'
      });
    }
    
  } catch (error) {
    console.error('Chat error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Failed to process your question. Please try again!',
      timestamp: new Date().toISOString()
    });
  }
};