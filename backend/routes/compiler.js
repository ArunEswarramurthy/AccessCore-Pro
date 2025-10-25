const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);
const mysql = require('mysql2/promise');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Database connection
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '12345',
  database: process.env.DB_NAME || 'test_platform1'
};

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Create temp directory if it doesn't exist
const tempDir = path.join(__dirname, '../temp');
fs.mkdir(tempDir, { recursive: true }).catch(() => {});

// Language configurations
const languageConfigs = {
  java: {
    extension: '.java',
    compileCmd: (filename) => `javac "${filename}"`,
    runCmd: (filename) => `java -cp "${path.dirname(filename)}" ${path.basename(filename, '.java')}`,
    timeout: 10000
  },
  cpp: {
    extension: '.cpp',
    compileCmd: (filename) => `g++ -o "${filename.replace('.cpp', '.exe')}" "${filename}"`,
    runCmd: (filename) => `"${filename.replace('.cpp', '.exe')}"`,
    timeout: 10000
  },
  c: {
    extension: '.c',
    compileCmd: (filename) => `gcc -o "${filename.replace('.c', '.exe')}" "${filename}"`,
    runCmd: (filename) => `"${filename.replace('.c', '.exe')}"`,
    timeout: 10000
  },
  python: {
    extension: '.py',
    compileCmd: null,
    runCmd: (filename) => `python "${filename}"`,
    timeout: 10000
  }
};

// Execute code with timeout
const executeWithTimeout = (command, timeout = 10000, input = '') => {
  return new Promise((resolve, reject) => {
    const child = exec(command, { timeout }, (error, stdout, stderr) => {
      if (error) {
        if (error.code === 'TIMEOUT') {
          resolve({ success: false, error: 'Execution timeout (10 seconds)', output: '', executionTime: timeout });
        } else {
          resolve({ success: false, error: stderr || error.message, output: stdout, executionTime: Date.now() - startTime });
        }
      } else {
        resolve({ success: true, output: stdout, error: stderr, executionTime: Date.now() - startTime });
      }
    });

    const startTime = Date.now();

    if (input) {
      child.stdin.write(input);
      child.stdin.end();
    }
  });
};

// Save code to database
const saveCodeToDatabase = async (userId, language, code, title = 'Untitled') => {
  try {
    const connection = await mysql.createConnection(dbConfig);
    const query = `
      INSERT INTO user_codes (user_id, language, code, title, created_at, updated_at)
      VALUES (?, ?, ?, ?, NOW(), NOW())
      ON DUPLICATE KEY UPDATE
      code = VALUES(code), updated_at = NOW()
    `;
    const [result] = await connection.execute(query, [userId, language, code, title]);
    await connection.end();
    return result.insertId;
  } catch (error) {
    console.error('Database save error:', error);
    throw error;
  }
};

// Get user's saved codes
const getUserCodes = async (userId) => {
  try {
    const connection = await mysql.createConnection(dbConfig);
    const query = `
      SELECT id, language, title, code, created_at, updated_at
      FROM user_codes
      WHERE user_id = ?
      ORDER BY updated_at DESC
    `;
    const [rows] = await connection.execute(query, [userId]);
    await connection.end();
    return rows;
  } catch (error) {
    console.error('Database fetch error:', error);
    throw error;
  }
};

// Helper function to decode HTML entities and clean response
const cleanAIResponse = (text) => {
  if (!text) return text;
  
  // Decode HTML entities
  const htmlEntities = {
    '&quot;': '"',
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&#39;': "'",
    '&nbsp;': ' '
  };
  
  let cleaned = text;
  Object.keys(htmlEntities).forEach(entity => {
    cleaned = cleaned.replace(new RegExp(entity, 'g'), htmlEntities[entity]);
  });
  
  return cleaned;
};

// AI Assistant function with fallback
const getAIAssistance = async (code, language, type, error = null) => {
  let prompt = '';
  
  // Create more professional prompts
  switch (type) {
    case 'debug':
      prompt = `As a professional code reviewer, analyze this ${language} code for bugs and provide solutions:

Code:
\`\`\`${language}
${code}
\`\`\`

${error ? `Error Message: ${error}\n` : ''}
Please provide:
1. **Issue Analysis**: Identify the specific problems
2. **Root Cause**: Explain why these issues occur
3. **Solution**: Provide corrected code with explanations
4. **Best Practices**: Recommendations to prevent similar issues

Format your response professionally with clear sections.`;
      break;
    case 'explain':
      prompt = `As a programming instructor, explain this ${language} code clearly and professionally:

Code:
\`\`\`${language}
${code}
\`\`\`

Please provide:
1. **Overview**: What this code accomplishes
2. **Step-by-Step Breakdown**: Explain each important section
3. **Key Concepts**: Programming principles demonstrated
4. **Usage**: How and when to use this code

Use clear, educational language suitable for learning.`;
      break;
    case 'optimize':
      prompt = `As a performance optimization expert, analyze and improve this ${language} code:

Code:
\`\`\`${language}
${code}
\`\`\`

Please provide:
1. **Current Analysis**: Time/space complexity assessment
2. **Optimization Opportunities**: Specific areas for improvement
3. **Optimized Code**: Enhanced version with better performance
4. **Performance Comparison**: Before vs after analysis

Focus on practical, measurable improvements.`;
      break;
    case 'complete':
      prompt = `As a senior developer, complete this ${language} code professionally:

Incomplete Code:
\`\`\`${language}
${code}
\`\`\`

Please provide:
1. **Completed Code**: Full, working implementation
2. **Added Features**: What functionality was implemented
3. **Design Decisions**: Explain your implementation choices
4. **Testing**: Suggest how to test the completed code

Ensure the code follows best practices and is production-ready.`;
      break;
    default:
      prompt = `Provide professional assistance with this ${language} code:\n\n${code}`;
  }

  // Try Groq AI first (more reliable)
  try {
    const axios = require('axios');
    const GROQ_API_KEY = process.env.GROQ_API_KEY;
    
    console.log('🤖 Using Groq AI for assistance...');
    const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
      model: 'llama-3.1-8b-instant',
      messages: [{ 
        role: 'system', 
        content: 'You are a professional programming assistant. Provide clear, well-formatted responses with proper code examples. Use markdown formatting for better readability.' 
      }, { 
        role: 'user', 
        content: prompt 
      }],
      temperature: 0.3,
      max_tokens: 2000
    }, {
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 20000
    });
    
    console.log('✅ Groq AI response received');
    const aiResponse = response.data.choices[0].message.content;
    return cleanAIResponse(aiResponse);
  } catch (grokError) {
    console.error('❌ Groq AI failed:', grokError.response?.data || grokError.message);
  }

  // Try Gemini as fallback
  try {
    if (process.env.GEMINI_API_KEY) {
      console.log('🤖 Trying Gemini AI as fallback...');
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const aiResponse = response.text();
      return cleanAIResponse(aiResponse);
    }
  } catch (geminiError) {
    console.log('❌ Gemini AI also failed:', geminiError.message);
  }

  // Professional fallback responses
  const fallbackResponses = {
    debug: `# 🐛 Debug Analysis

## Issue Identification
The code requires debugging to identify and resolve potential issues.

## Common Problems to Check:
• **Syntax Errors**: Missing semicolons, brackets, or parentheses
• **Variable Issues**: Undeclared variables or scope problems
• **Type Errors**: Incorrect data type usage or conversions
• **Logic Errors**: Incorrect conditional statements or loop logic
• **Runtime Errors**: Null pointer exceptions or array bounds

## Debugging Strategy:
1. **Compile Check**: Ensure code compiles without syntax errors
2. **Add Logging**: Insert print statements to trace execution flow
3. **Test Cases**: Run with various input values
4. **Step Through**: Use debugger to examine variable states
5. **Error Handling**: Add try-catch blocks for robust error management

## ${language} Specific Tips:
${language === 'java' ? '• Check for proper exception handling\n• Verify class and method declarations\n• Ensure proper import statements' : 
  language === 'python' ? '• Check indentation and syntax\n• Verify variable names and scope\n• Use proper exception handling' :
  language === 'cpp' ? '• Check memory management\n• Verify pointer usage\n• Include necessary headers' :
  '• Follow language-specific best practices'}

*Note: AI debugging service is temporarily unavailable. These are general debugging guidelines.*`,

    explain: `# 📝 Code Explanation

## Overview
This ${language} code implements specific functionality based on the provided logic structure.

## Code Structure Analysis:

### **Main Components:**
• **Variables & Data Types**: Storage and data management
• **Control Flow**: Conditional logic and iteration patterns
• **Functions/Methods**: Modular code organization
• **Input/Output**: Data interaction mechanisms

### **Execution Flow:**
1. **Initialization**: Variable setup and configuration
2. **Processing**: Core logic implementation
3. **Output**: Result generation and display

## ${language} Specific Features:
${language === 'java' ? '• Object-oriented programming principles\n• Strong typing system\n• Platform independence' :
  language === 'python' ? '• Dynamic typing and flexibility\n• Readable syntax structure\n• Extensive library support' :
  language === 'cpp' ? '• Low-level memory control\n• High performance execution\n• Object-oriented features' :
  '• Language-specific characteristics'}

## Best Practices Applied:
• Clear variable naming conventions
• Proper code structure and organization
• Appropriate use of language features

*Note: AI explanation service is temporarily unavailable. This is a general code structure analysis.*`,

    optimize: `# ⚡ Code Optimization Analysis

## Performance Assessment

### **Current Code Analysis:**
• **Time Complexity**: Analyze algorithmic efficiency
• **Space Complexity**: Memory usage evaluation
• **Bottlenecks**: Identify performance constraints

### **Optimization Opportunities:**

#### **Algorithm Improvements:**
• Use more efficient data structures
• Reduce nested loop complexity
• Implement caching mechanisms
• Optimize recursive functions

#### **${language} Specific Optimizations:**
${language === 'java' ? '• Use StringBuilder for string concatenation\n• Implement proper collection usage\n• Optimize object creation patterns' :
  language === 'python' ? '• Use list comprehensions where appropriate\n• Leverage built-in functions\n• Consider generator expressions' :
  language === 'cpp' ? '• Optimize memory allocation\n• Use references instead of copies\n• Implement move semantics' :
  '• Apply language-specific optimization techniques'}

#### **General Performance Tips:**
1. **Data Structure Selection**: Choose appropriate containers
2. **Loop Optimization**: Minimize iterations and operations
3. **Memory Management**: Reduce allocation overhead
4. **Caching**: Store frequently accessed data
5. **Profiling**: Measure actual performance impact

### **Recommended Approach:**
• Profile code to identify actual bottlenecks
• Apply optimizations incrementally
• Test performance improvements
• Maintain code readability

*Note: AI optimization service is temporarily unavailable. These are general optimization guidelines.*`,

    complete: `# 🔧 Code Completion Analysis

## Code Assessment
The provided code appears to require additional implementation to achieve full functionality.

## Completion Strategy:

### **Missing Components Analysis:**
• **Function Implementations**: Complete method bodies
• **Error Handling**: Add robust exception management
• **Input Validation**: Ensure data integrity
• **Edge Cases**: Handle boundary conditions
• **Documentation**: Add meaningful comments

### **Implementation Approach:**

#### **Step 1: Core Logic**
• Identify the main algorithm or business logic
• Implement the primary functionality
• Ensure proper data flow

#### **Step 2: Error Handling**
• Add try-catch blocks where appropriate
• Validate input parameters
• Handle edge cases gracefully

#### **Step 3: ${language} Best Practices**
${language === 'java' ? '• Follow Java naming conventions\n• Implement proper exception handling\n• Use appropriate access modifiers' :
  language === 'python' ? '• Follow PEP 8 style guidelines\n• Use proper exception handling\n• Implement docstrings' :
  language === 'cpp' ? '• Follow C++ best practices\n• Manage memory properly\n• Use const correctness' :
  '• Apply language-specific conventions'}

#### **Step 4: Testing & Validation**
• Create test cases for different scenarios
• Verify functionality with sample inputs
• Check for memory leaks (if applicable)

### **Completion Checklist:**
- [ ] All functions have complete implementations
- [ ] Error handling is properly implemented
- [ ] Input validation is in place
- [ ] Code follows language conventions
- [ ] Comments explain complex logic

*Note: AI completion service is temporarily unavailable. These are general completion guidelines.*`
  };

  return fallbackResponses[type] || 'AI assistance is currently unavailable. Please try again later.';
};

// Routes

// Execute code
router.post('/execute', async (req, res) => {
  try {
    const { code, language, input = '', userId } = req.body;

    if (!code || !language) {
      return res.status(400).json({ success: false, error: 'Code and language are required' });
    }

    if (!languageConfigs[language]) {
      return res.status(400).json({ success: false, error: 'Unsupported language' });
    }

    const config = languageConfigs[language];
    const timestamp = Date.now();
    const baseFilename = `code_${timestamp}`;
    const filename = path.join(tempDir, `${baseFilename}${config.extension}`);

    // For Java, modify class name to match filename
    let modifiedCode = code;
    if (language === 'java') {
      // Replace any class name with the filename
      modifiedCode = code.replace(/class\s+\w+/g, `class ${baseFilename}`);
    }

    // Write code to file
    await fs.writeFile(filename, modifiedCode);

    let result = { success: true, output: '', error: '', executionTime: 0 };

    try {
      // Compile if needed
      if (config.compileCmd) {
        const compileResult = await executeWithTimeout(config.compileCmd(filename), config.timeout);
        if (!compileResult.success) {
          result = { success: false, error: compileResult.error, output: '', executionTime: compileResult.executionTime };
        }
      }

      // Execute if compilation succeeded or no compilation needed
      if (result.success) {
        const executeResult = await executeWithTimeout(config.runCmd(filename), config.timeout, input);
        result = executeResult;
      }

      // Save successful executions to database
      if (result.success && userId) {
        try {
          await saveCodeToDatabase(userId, language, code);
        } catch (dbError) {
          console.error('Failed to save code:', dbError);
        }
      }

    } finally {
      // Cleanup files
      try {
        await fs.unlink(filename);
        if (config.compileCmd && language !== 'python') {
          const executablePath = filename.replace(config.extension, language === 'java' ? '.class' : '.exe');
          await fs.unlink(executablePath).catch(() => {});
        }
      } catch (cleanupError) {
        console.error('Cleanup error:', cleanupError);
      }
    }

    res.json(result);

  } catch (error) {
    console.error('Execution error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// AI Assistant endpoint
router.post('/ai-assist', async (req, res) => {
  try {
    const { code, language, type, error } = req.body;

    if (!code || !language || !type) {
      return res.status(400).json({ success: false, error: 'Code, language, and type are required' });
    }

    const assistance = await getAIAssistance(code, language, type, error);
    res.json({ success: true, assistance });

  } catch (error) {
    console.error('AI assistance error:', error);
    res.status(500).json({ success: false, error: 'AI assistance failed' });
  }
});

// Save code
router.post('/save', async (req, res) => {
  try {
    const { userId, language, code, title } = req.body;

    if (!userId || !language || !code) {
      return res.status(400).json({ success: false, error: 'User ID, language, and code are required' });
    }

    const codeId = await saveCodeToDatabase(userId, language, code, title);
    res.json({ success: true, codeId });

  } catch (error) {
    console.error('Save error:', error);
    res.status(500).json({ success: false, error: 'Failed to save code' });
  }
});

// Get saved codes
router.get('/saved/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const codes = await getUserCodes(userId);
    res.json({ success: true, codes });

  } catch (error) {
    console.error('Fetch error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch saved codes' });
  }
});

// Get code templates
router.get('/templates/:language', (req, res) => {
  const { language } = req.params;
  
  const templates = {
    java: `class Solution {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}`,
    c: `#include <stdio.h>

int main() {
    printf("Hello, World!\\n");
    return 0;
}`,
    python: `print("Hello, World!")`
  };

  if (templates[language]) {
    res.json({ success: true, template: templates[language] });
  } else {
    res.status(400).json({ success: false, error: 'Unsupported language' });
  }
});

module.exports = router;