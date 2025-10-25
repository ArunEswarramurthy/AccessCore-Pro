const axios = require('axios');

async function testAllAIFeatures() {
  const baseURL = 'http://localhost:5000/api/compiler';
  
  const testCode = `
public class Test {
    public static void main(String[] args) {
        int x = 5;
        System.out.println(x++ + ++x);
    }
}`;

  const features = ['explain', 'debug', 'optimize', 'complete'];
  
  console.log('Testing AI Assistant features...\n');
  
  for (const feature of features) {
    try {
      console.log(`Testing ${feature}...`);
      
      const response = await axios.post(`${baseURL}/ai-assist`, {
        code: testCode,
        language: 'java',
        type: feature,
        error: feature === 'debug' ? 'Compilation error' : ''
      });

      if (response.data.success) {
        console.log(`✅ ${feature} - Working`);
        console.log(`Response length: ${response.data.assistance.length} characters`);
        console.log(`Preview: ${response.data.assistance.substring(0, 100)}...\n`);
      } else {
        console.log(`❌ ${feature} - Failed:`, response.data.error);
      }
      
    } catch (error) {
      console.log(`❌ ${feature} - Error:`, error.response?.data?.error || error.message);
    }
  }
  
  console.log('AI Assistant test complete!');
}

testAllAIFeatures();