const axios = require('axios');

async function testAIAssistant() {
  console.log('🧪 Testing AI Assistant Endpoints...\n');

  const baseURL = 'http://localhost:5000/api';
  
  // Test data
  const testCode = `
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n-1) + fibonacci(n-2);
}
console.log(fibonacci(10));
  `;

  const tests = [
    {
      name: 'Explain Code',
      endpoint: '/ai-assistant/explain',
      data: { code: testCode, language: 'javascript' }
    },
    {
      name: 'Debug Code',
      endpoint: '/ai-assistant/debug', 
      data: { code: testCode, language: 'javascript', error: 'Stack overflow' }
    },
    {
      name: 'Optimize Code',
      endpoint: '/ai-assistant/optimize',
      data: { code: testCode, language: 'javascript' }
    },
    {
      name: 'Complete Code',
      endpoint: '/ai-assistant/complete',
      data: { code: 'function factorial(n) {', language: 'javascript' }
    }
  ];

  for (const test of tests) {
    try {
      console.log(`Testing ${test.name}...`);
      const response = await axios.post(`${baseURL}${test.endpoint}`, test.data, {
        timeout: 20000
      });
      
      if (response.data.success) {
        const content = response.data.explanation || response.data.analysis || response.data.optimization || response.data.completion;
        console.log(`✅ ${test.name}: ${content.substring(0, 100)}...`);
        if (response.data.fallback) {
          console.log('   ⚠️  Using fallback response');
        }
      } else {
        console.log(`❌ ${test.name}: Failed`);
      }
    } catch (error) {
      console.log(`❌ ${test.name}: ${error.response?.data?.error || error.message}`);
    }
    console.log('');
  }

  // Test compiler AI assistance
  console.log('Testing Compiler AI Assistance...');
  try {
    const response = await axios.post(`${baseURL}/compiler/ai-assist`, {
      code: testCode,
      language: 'javascript',
      type: 'explain'
    }, { timeout: 20000 });
    
    if (response.data.success) {
      console.log(`✅ Compiler AI: ${response.data.assistance.substring(0, 100)}...`);
    } else {
      console.log('❌ Compiler AI: Failed');
    }
  } catch (error) {
    console.log(`❌ Compiler AI: ${error.response?.data?.error || error.message}`);
  }
}

testAIAssistant().catch(console.error);