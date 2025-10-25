const axios = require('axios');

const testJavaCompiler = async () => {
  try {
    const response = await axios.post('http://localhost:5000/api/compiler/execute', {
      code: `class Solution {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`,
      language: 'java',
      input: ''
    });
    
    console.log('Success:', response.data);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
};

testJavaCompiler();