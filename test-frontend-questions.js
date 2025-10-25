const axios = require('axios');

const testFrontendQuestions = async () => {
  try {
    // Test getting questions for section 1
    console.log('Testing frontend questions for section 1...');
    const response = await axios.get('http://localhost:5000/api/frontend/questions/1', {
      headers: { 
        Authorization: `Bearer fake-token` // This might need a real token
      }
    });
    
    console.log('Response:', response.data);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
};

testFrontendQuestions();