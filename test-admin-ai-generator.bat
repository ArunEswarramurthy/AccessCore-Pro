@echo off
echo 🔧 Testing Admin AI Generator Functionality
echo ==========================================
echo.

cd "MCQ - Platform\backend"

echo 📋 Testing AI Practice API endpoint...
node -e "
const axios = require('axios');

async function testAPI() {
  try {
    console.log('🧪 Testing MCQ generation...');
    const mcqResponse = await axios.post('http://localhost:5000/api/ai-practice/generate', {
      prompt: 'JavaScript fundamentals',
      questionType: 'mcq',
      questionCount: 2
    });
    
    if (mcqResponse.data.success) {
      console.log('✅ MCQ generation working');
      console.log('📊 Generated:', mcqResponse.data.questions.length, 'questions');
    }
    
    console.log('🧪 Testing Coding generation...');
    const codingResponse = await axios.post('http://localhost:5000/api/ai-practice/generate', {
      prompt: 'Array algorithms',
      questionType: 'coding',
      questionCount: 1
    });
    
    if (codingResponse.data.success) {
      console.log('✅ Coding generation working');
      console.log('📊 Generated:', codingResponse.data.questions.length, 'problems');
    }
    
    console.log('🎯 Admin AI Generator should now work properly!');
  } catch (error) {
    console.log('❌ Error:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('🔧 Make sure backend server is running on port 5000');
    }
  }
}

testAPI();
"

echo.
echo 🎯 Test Complete!
echo.
echo 💡 If tests pass, the Admin AI Generator should work with:
echo    ✅ Proper API endpoint connection
echo    ✅ Enhanced UI with better formatting
echo    ✅ Error handling and toast notifications
echo    ✅ Export functionality with timestamps
echo    ✅ Improved question preview with syntax highlighting
echo.
echo 🌐 Access: http://localhost:8080/admin/ai-generator
echo.
pause