// Using built-in fetch (Node.js 18+)

async function testStudentAssessmentFix() {
  try {
    console.log('🧪 Testing Student Assessment Fix...');
    console.log('='.repeat(50));

    // Test the API endpoint that the frontend calls
    const response = await fetch('http://localhost:5000/api/test', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const allTests = await response.json();
    console.log(`📊 Total tests in database: ${allTests.length}`);

    // Filter tests like the frontend does
    const availableTests = allTests.filter(test => 
      test.status === 'scheduled' || test.status === 'saved' || test.status === 'active'
    );

    console.log(`✅ Available tests for students: ${availableTests.length}`);
    console.log('');

    // Check each available test for questions
    let testsWithQuestions = 0;
    
    for (const test of availableTests) {
      console.log(`🔍 Checking test: ${test.name} (${test.status})`);
      
      try {
        const detailResponse = await fetch(`http://localhost:5000/api/test/${test.testId}`);
        if (detailResponse.ok) {
          const detailData = await detailResponse.json();
          
          const hasQuestions = detailData.Sections && detailData.Sections.length > 0 && 
            detailData.Sections.some(section => 
              (section.MCQs && section.MCQs.length > 0) ||
              (section.codingQuestions && section.codingQuestions.length > 0) ||
              (section.frontendQuestions && section.frontendQuestions.length > 0)
            );
          
          if (hasQuestions) {
            testsWithQuestions++;
            console.log(`  ✅ Has questions (${detailData.Sections.length} sections)`);
            
            // Show section details
            detailData.Sections.forEach(section => {
              const mcqCount = section.MCQs ? section.MCQs.length : 0;
              const codingCount = section.codingQuestions ? section.codingQuestions.length : 0;
              const frontendCount = section.frontendQuestions ? section.frontendQuestions.length : 0;
              const totalQuestions = mcqCount + codingCount + frontendCount;
              
              console.log(`    - ${section.name} (${section.type}): ${totalQuestions} questions`);
            });
          } else {
            console.log(`  ❌ No questions found`);
          }
        } else {
          console.log(`  ❌ Failed to fetch details`);
        }
      } catch (error) {
        console.log(`  ❌ Error: ${error.message}`);
      }
      
      console.log('');
    }

    console.log('='.repeat(50));
    console.log(`📈 Summary:`);
    console.log(`  Total tests: ${allTests.length}`);
    console.log(`  Available tests: ${availableTests.length}`);
    console.log(`  Tests with questions: ${testsWithQuestions}`);
    
    if (testsWithQuestions > 0) {
      console.log(`\n🎉 SUCCESS: Students should now see ${testsWithQuestions} test(s) in the Assessment Center!`);
      console.log(`\n📝 To test:`);
      console.log(`  1. Go to http://localhost:8080/student/assessment`);
      console.log(`  2. You should see the available tests listed`);
      console.log(`  3. Tests with 'Available' badge can be started immediately`);
    } else {
      console.log(`\n❌ ISSUE: No tests with questions found. Students will see "No tests available" message.`);
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testStudentAssessmentFix()
  .then(() => {
    console.log('\n✅ Test completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Test failed:', error);
    process.exit(1);
  });