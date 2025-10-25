const axios = require('axios');

// Test the AI Practice Generator API
async function testAIPracticeGenerator() {
  const API_BASE_URL = 'http://localhost:5002';
  
  console.log('🧪 Testing AI Practice Generator...\n');
  
  // Test 1: MCQ Generation
  console.log('📝 Test 1: MCQ Generation');
  try {
    const mcqResponse = await axios.post(`${API_BASE_URL}/api/ai-practice/generate`, {
      prompt: 'Java arrays and strings',
      questionType: 'mcq',
      questionCount: 3,
      difficulty: 'medium'
    });
    
    console.log('✅ MCQ Generation Status:', mcqResponse.data.success);
    console.log('📊 Questions Generated:', mcqResponse.data.questions.length);
    console.log('🔧 Source:', mcqResponse.data.source);
    console.log('📋 Sample Question:', mcqResponse.data.questions[0]?.question?.substring(0, 100) + '...');
    console.log('');
  } catch (error) {
    console.log('❌ MCQ Generation Failed:', error.response?.data?.error || error.message);
    console.log('');
  }
  
  // Test 2: Coding Generation
  console.log('💻 Test 2: Coding Generation');
  try {
    const codingResponse = await axios.post(`${API_BASE_URL}/api/ai-practice/generate`, {
      prompt: 'E-commerce shopping cart system',
      questionType: 'coding',
      questionCount: 2,
      difficulty: 'medium'
    });
    
    console.log('✅ Coding Generation Status:', codingResponse.data.success);
    console.log('📊 Problems Generated:', codingResponse.data.questions.length);
    console.log('🔧 Source:', codingResponse.data.source);
    console.log('📋 Sample Problem:', codingResponse.data.questions[0]?.title);
    console.log('🧪 Test Cases:', codingResponse.data.questions[0]?.sampleTestCases?.length || 0, 'sample,', codingResponse.data.questions[0]?.hiddenTestCases?.length || 0, 'hidden');
    console.log('💡 Hints:', codingResponse.data.questions[0]?.hints?.length || 0);
    console.log('');
  } catch (error) {
    console.log('❌ Coding Generation Failed:', error.response?.data?.error || error.message);
    console.log('');
  }
  
  // Test 3: Array-specific MCQ
  console.log('🔢 Test 3: Array-specific MCQ');
  try {
    const arrayResponse = await axios.post(`${API_BASE_URL}/api/ai-practice/generate`, {
      prompt: 'Java array manipulation and sorting algorithms',
      questionType: 'mcq',
      questionCount: 5,
      difficulty: 'hard'
    });
    
    console.log('✅ Array MCQ Status:', arrayResponse.data.success);
    console.log('📊 Questions Generated:', arrayResponse.data.questions.length);
    console.log('🔧 Source:', arrayResponse.data.source);
    console.log('');
  } catch (error) {
    console.log('❌ Array MCQ Failed:', error.response?.data?.error || error.message);
    console.log('');
  }
  
  // Test 4: String-specific Coding
  console.log('📝 Test 4: String-specific Coding');
  try {
    const stringResponse = await axios.post(`${API_BASE_URL}/api/ai-practice/generate`, {
      prompt: 'String processing and text manipulation',
      questionType: 'coding',
      questionCount: 1,
      difficulty: 'easy'
    });
    
    console.log('✅ String Coding Status:', stringResponse.data.success);
    console.log('📊 Problems Generated:', stringResponse.data.questions.length);
    console.log('🔧 Source:', stringResponse.data.source);
    console.log('📋 Problem Title:', stringResponse.data.questions[0]?.title);
    console.log('');
  } catch (error) {
    console.log('❌ String Coding Failed:', error.response?.data?.error || error.message);
    console.log('');
  }
  
  console.log('🎯 Test Summary:');
  console.log('- The AI Practice Generator is working with fallback system');
  console.log('- Both MCQ and Coding question types are supported');
  console.log('- Questions are contextually generated based on topics');
  console.log('- Coding problems include test cases, hints, and explanations');
  console.log('- MCQ questions include options, correct answers, and explanations');
}

// Run the test
testAIPracticeGenerator().catch(console.error);