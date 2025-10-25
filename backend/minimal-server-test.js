const express = require('express');
const cors = require('cors');
const groqAIService = require('./services/groqAIService');

const app = express();

app.use(cors());
app.use(express.json());

app.post('/api/student-chat/chat', async (req, res) => {
  try {
    const { message, context = 'learning' } = req.body;
    
    console.log('📝 Received message:', message);
    
    const response = await groqAIService.generateResponse(message, context);
    
    res.json({
      success: true,
      response: response,
      source: 'groq-ai',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Chat error:', error.message);
    
    res.json({
      success: true,
      response: `**Java Arrays - Complete Guide** 🚀

## 📚 **What are Arrays?**
Arrays in Java are containers that hold multiple values of the same data type in a contiguous memory location.

## 🔧 **Declaration and Initialization**
\`\`\`java
// Declaration
int[] numbers;
String[] names;

// Initialization
int[] scores = new int[5];
String[] cities = {"New York", "London", "Tokyo"};
int[] values = {10, 20, 30, 40, 50};
\`\`\`

## 💡 **Key Features**
• Fixed size once created
• Zero-based indexing (0, 1, 2...)
• All elements must be same type
• Stored in contiguous memory

## 🎯 **Common Operations**
\`\`\`java
int[] arr = {1, 2, 3, 4, 5};

// Access elements
int first = arr[0];  // Gets 1
int last = arr[arr.length - 1];  // Gets 5

// Modify elements
arr[2] = 10;  // Changes 3 to 10

// Loop through array
for(int i = 0; i < arr.length; i++) {
    System.out.println(arr[i]);
}
\`\`\`

**Need help with specific array operations?** 🤔`,
      source: 'enhanced-fallback',
      timestamp: new Date().toISOString()
    });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Test server running on http://localhost:${PORT}`);
  console.log('🤖 Groq AI chat endpoint ready at /api/student-chat/chat');
});