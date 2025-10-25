const axios = require('axios');

// Local LLM Configuration (Ollama)
const LOCAL_LLM_URL = 'http://localhost:11434/api/generate';
const LOCAL_MODEL = 'llama2'; // or 'codellama', 'mistral', etc.

async function generateLocalLLMResponse(message, context) {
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
    const response = await axios.post(LOCAL_LLM_URL, {
      model: LOCAL_MODEL,
      prompt: systemPrompt,
      stream: false,
      options: {
        temperature: 0.7,
        top_p: 0.9,
        max_tokens: 1000
      }
    }, {
      timeout: 30000
    });
    
    return response.data.response;
  } catch (error) {
    throw error;
  }
}

function generateEnhancedFallback(message) {
  const lowerMessage = message.toLowerCase();
  
  // Java OOP concepts
  if (lowerMessage.includes('java') && (lowerMessage.includes('oop') || lowerMessage.includes('object') || lowerMessage.includes('class') || lowerMessage.includes('inherit'))) {
    return `☕ **Java Object-Oriented Programming (OOP)**\n\n## 🎯 **The Four Pillars of OOP**\n\n### 1️⃣ **Encapsulation** 🔒\n**Concept**: Bundling data and methods together, hiding internal details\n\n\`\`\`java\npublic class BankAccount {\n    private double balance;  // Private data\n    \n    public void deposit(double amount) {\n        if (amount > 0) {\n            balance += amount;\n        }\n    }\n    \n    public double getBalance() {\n        return balance;  // Controlled access\n    }\n}\n\`\`\`\n\n### 2️⃣ **Inheritance** 🧬\n**Concept**: Child classes inherit properties from parent classes\n\n\`\`\`java\n// Parent class\nclass Animal {\n    protected String name;\n    \n    public void eat() {\n        System.out.println(name + " is eating");\n    }\n}\n\n// Child class\nclass Dog extends Animal {\n    public void bark() {\n        System.out.println(name + " is barking");\n    }\n}\n\`\`\`\n\nWhat specific OOP concept would you like me to explain further? 🤔`;
  }
  
  // Default comprehensive response
  return `🤖 **Your AI Learning Assistant**\n\n## ✨ **I can help you with:**\n• 💻 **Programming**: Python, Java, JavaScript, C++, algorithms\n• 📊 **Mathematics**: Algebra, calculus, statistics, discrete math\n• 🧠 **Computer Science**: Data structures, algorithms, system design\n• 📚 **Study Skills**: Effective techniques, exam preparation, time management\n• 🔧 **Problem Solving**: Step-by-step breakdowns, debugging, optimization\n\n**What would you like to learn today?** 🚀📈`;
}

exports.chatWithAI = async (req, res) => {
  try {
    const { message, context = 'study' } = req.body;
    
    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }
    
    // Try local LLM first
    try {
      const aiResponse = await generateLocalLLMResponse(message.trim(), context);
      
      res.json({
        success: true,
        response: aiResponse,
        timestamp: new Date().toISOString(),
        source: 'local-llm'
      });
    } catch (aiError) {
      console.log('Local LLM unavailable, using enhanced fallback');
      
      // Use enhanced fallback responses
      const fallbackResponse = generateEnhancedFallback(message.trim());
      
      res.json({
        success: true,
        response: fallbackResponse,
        timestamp: new Date().toISOString(),
        source: 'fallback',
        fallback: true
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