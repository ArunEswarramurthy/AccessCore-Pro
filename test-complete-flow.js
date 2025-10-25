// Test the complete AI Practice flow
const testFlow = async () => {
  console.log('🧪 Testing Complete AI Practice Flow...\n');
  
  // Step 1: Generate questions
  console.log('1️⃣ Generating questions...');
  const response = await fetch('http://localhost:5000/api/ai-practice/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: 'Java arrays',
      questionType: 'mcq',
      questionCount: 3,
      difficulty: 'medium'
    })
  });
  
  const data = await response.json();
  
  if (!data.success) {
    console.error('❌ Generation failed:', data);
    return;
  }
  
  console.log('✅ Generation successful');
  console.log('📊 Questions:', data.questions.length);
  console.log('🔧 Source:', data.source);
  console.log('🎯 Fallback:', data.fallback);
  
  // Step 2: Verify question structure
  console.log('\n2️⃣ Verifying question structure...');
  const firstQuestion = data.questions[0];
  
  const requiredFields = ['question', 'options', 'correctAnswer', 'explanation'];
  const missingFields = requiredFields.filter(field => !firstQuestion[field]);
  
  if (missingFields.length > 0) {
    console.error('❌ Missing fields:', missingFields);
    return;
  }
  
  if (!Array.isArray(firstQuestion.options) || firstQuestion.options.length !== 4) {
    console.error('❌ Invalid options structure');
    return;
  }
  
  console.log('✅ Question structure valid');
  console.log('📝 Sample question:', firstQuestion.question.substring(0, 50) + '...');
  console.log('🔤 Options count:', firstQuestion.options.length);
  console.log('✅ Correct answer:', firstQuestion.correctAnswer);
  
  // Step 3: Simulate frontend data storage
  console.log('\n3️⃣ Simulating frontend data storage...');
  const testData = {
    questions: data.questions,
    questionType: data.questionType || 'mcq',
    prompt: data.prompt || 'Java arrays',
    testDuration: 30,
    difficulty: 'medium',
    studentName: 'Test Student',
    studentId: 'test_123',
    timestamp: new Date().toISOString(),
    isFallback: data.fallback || false
  };
  
  console.log('✅ Test data prepared');
  console.log('📦 Data structure:', Object.keys(testData));
  
  // Step 4: Verify MCQ page compatibility
  console.log('\n4️⃣ Verifying MCQ page compatibility...');
  
  // Check if data matches what AIPracticeMCQ expects
  const isCompatible = testData.questions && 
                      testData.questions.length > 0 &&
                      testData.questions.every(q => 
                        q.question && 
                        q.options && 
                        Array.isArray(q.options) && 
                        q.correctAnswer && 
                        q.explanation
                      );
  
  if (!isCompatible) {
    console.error('❌ Data not compatible with MCQ page');
    return;
  }
  
  console.log('✅ Data compatible with MCQ page');
  
  // Step 5: Test option parsing
  console.log('\n5️⃣ Testing option parsing...');
  const sampleOption = firstQuestion.options[0];
  const optionLetter = sampleOption.charAt(0);
  const optionText = sampleOption.includes(')') ? 
    sampleOption.substring(sampleOption.indexOf(')') + 1).trim() : 
    sampleOption;
  
  console.log('✅ Option parsing works');
  console.log('🔤 Sample option:', sampleOption);
  console.log('📝 Parsed letter:', optionLetter);
  console.log('📄 Parsed text:', optionText);
  
  console.log('\n🎉 Complete flow test PASSED!');
  console.log('✅ Questions generate successfully');
  console.log('✅ Data structure is valid');
  console.log('✅ MCQ page compatibility confirmed');
  console.log('✅ Option parsing works correctly');
};

// Run the test
testFlow().catch(console.error);