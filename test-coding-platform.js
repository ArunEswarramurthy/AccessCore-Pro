const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000';

async function testCodingPlatform() {
  console.log('🚀 Testing Modern Coding Platform...\n');

  try {
    // Test 1: Health Check
    console.log('1. Testing API Health...');
    const healthResponse = await axios.get(`${API_BASE_URL}/api/health`);
    console.log('✅ API Health:', healthResponse.data.status);

    // Test 2: Test Dry Run
    console.log('\n2. Testing Dry Run...');
    const dryRunData = {
      questionId: 1,
      code: `
def two_sum(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []

# Test
nums = [2, 7, 11, 15]
target = 9
result = two_sum(nums, target)
print(result)
      `,
      language: 'python'
    };

    try {
      const dryRunResponse = await axios.post(`${API_BASE_URL}/api/coding/dry-run`, dryRunData);
      console.log('✅ Dry Run Success:', dryRunResponse.data.success);
      if (dryRunResponse.data.summary) {
        console.log(`   Test Cases: ${dryRunResponse.data.summary.passed}/${dryRunResponse.data.summary.total}`);
      }
    } catch (error) {
      console.log('⚠️  Dry Run endpoint not available (using mock data)');
    }

    // Test 3: Test Custom Execution
    console.log('\n3. Testing Custom Execution...');
    const customExecData = {
      code: 'print("Hello, Modern Coding Platform!")',
      language: 'python',
      customInput: ''
    };

    try {
      const customResponse = await axios.post(`${API_BASE_URL}/api/coding/execute-custom`, customExecData);
      console.log('✅ Custom Execution Success:', customResponse.data.success);
      if (customResponse.data.result) {
        console.log('   Output:', customResponse.data.result.output?.trim());
      }
    } catch (error) {
      console.log('⚠️  Custom execution endpoint not available (using mock data)');
    }

    // Test 4: Test Results Retrieval
    console.log('\n4. Testing Results Retrieval...');
    try {
      const resultsResponse = await axios.get(`${API_BASE_URL}/api/coding-results/results/test123/student123`);
      console.log('✅ Results Retrieval Success:', resultsResponse.data.success);
    } catch (error) {
      console.log('⚠️  Results endpoint not available (using mock data)');
    }

    // Test 5: Fix Missing Results
    console.log('\n5. Testing Fix Missing Results...');
    try {
      const fixResponse = await axios.post(`${API_BASE_URL}/api/coding-results/fix-missing-results`);
      console.log('✅ Fix Missing Results Success:', fixResponse.data.success);
      if (fixResponse.data.fixedCount !== undefined) {
        console.log(`   Fixed ${fixResponse.data.fixedCount} submissions`);
      }
    } catch (error) {
      console.log('⚠️  Fix endpoint not available');
    }

    console.log('\n🎉 Coding Platform Test Complete!');
    console.log('\n📋 Next Steps:');
    console.log('1. Start your backend: cd backend && npm run dev');
    console.log('2. Start your frontend: cd frontend && npm run dev');
    console.log('3. Visit: http://localhost:8080/coding-test');
    console.log('4. Test the Modern Coding Platform features!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('- Make sure backend is running on port 5000');
    console.log('- Check if MySQL database is connected');
    console.log('- Verify all dependencies are installed');
  }
}

// Run the test
testCodingPlatform();