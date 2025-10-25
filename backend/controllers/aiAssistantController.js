const axios = require('axios');

// Use Ollama as primary AI service
async function callAI(prompt) {
  try {
    console.log('🤖 Calling Ollama AI...');
    const response = await axios.post('http://localhost:11434/api/generate', {
      model: 'llama3.2:3b',
      prompt: prompt,
      stream: false,
      options: {
        temperature: 0.7,
        num_predict: 1500
      }
    }, {
      timeout: 15000
    });
    
    console.log('✅ Ollama AI response received');
    return response.data.response;
  } catch (error) {
    console.error('❌ Ollama AI error:', error.message);
    throw error;
  }
}

// Explain Code Feature
exports.explainCode = async (req, res) => {
  try {
    const { code, language = 'javascript' } = req.body;
    
    if (!code || !code.trim()) {
      return res.status(400).json({ error: 'Code is required' });
    }

    const prompt = `You are an expert programming tutor. Explain this ${language} code in detail:

\`\`\`${language}
${code}
\`\`\`

Provide:
1. **Overview**: What this code does
2. **Line-by-Line Breakdown**: Explain each important line
3. **Key Concepts**: Programming concepts used
4. **Best Practices**: Any improvements or best practices
5. **Example Usage**: How to use this code

Keep explanations clear and educational.`;

    try {
      const explanation = await callAI(prompt);
      res.json({ 
        success: true, 
        explanation,
        feature: 'explain'
      });
    } catch (aiError) {
      // Fallback explanation
      const fallbackExplanation = `## 📝 Code Explanation

**Overview**: This ${language} code performs specific operations based on the logic implemented.

**Key Components**:
• Variables and data structures used
• Control flow (loops, conditions)
• Functions and their purposes
• Input/output operations

**Analysis**: The code follows standard ${language} syntax and conventions. Consider adding comments for better readability.

**Note**: AI service temporarily unavailable - basic analysis provided.`;

      res.json({ 
        success: true, 
        explanation: fallbackExplanation,
        feature: 'explain',
        fallback: true
      });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to explain code' });
  }
};

// Debug Code Feature
exports.debugCode = async (req, res) => {
  try {
    const { code, language = 'javascript', error: userError } = req.body;
    
    if (!code || !code.trim()) {
      return res.status(400).json({ error: 'Code is required' });
    }

    const prompt = `You are an expert debugger. Analyze this ${language} code for bugs and issues:

\`\`\`${language}
${code}
\`\`\`

${userError ? `Error encountered: ${userError}` : ''}

Provide:
1. **Bug Analysis**: Identify potential bugs and errors
2. **Common Issues**: Syntax errors, logic errors, runtime errors
3. **Fixes**: Specific solutions for each issue
4. **Prevention**: How to avoid these issues
5. **Corrected Code**: Fixed version if needed

Focus on practical debugging solutions.`;

    try {
      const debugAnalysis = await callAI(prompt);
      res.json({ 
        success: true, 
        analysis: debugAnalysis,
        feature: 'debug'
      });
    } catch (aiError) {
      // Fallback debug analysis
      const fallbackAnalysis = `## 🐛 Debug Analysis

**Common Issues to Check**:
• Syntax errors (missing semicolons, brackets)
• Variable scope and declaration issues
• Type mismatches and conversions
• Null/undefined reference errors
• Logic errors in conditions and loops

**Debugging Steps**:
1. Check console for error messages
2. Add console.log statements to trace execution
3. Verify variable values at key points
4. Test with different input values
5. Use browser developer tools or IDE debugger

**Note**: AI debugging service temporarily unavailable - general debugging tips provided.`;

      res.json({ 
        success: true, 
        analysis: fallbackAnalysis,
        feature: 'debug',
        fallback: true
      });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to debug code' });
  }
};

// Optimize Code Feature
exports.optimizeCode = async (req, res) => {
  try {
    const { code, language = 'javascript' } = req.body;
    
    if (!code || !code.trim()) {
      return res.status(400).json({ error: 'Code is required' });
    }

    const prompt = `You are a performance optimization expert. Optimize this ${language} code:

\`\`\`${language}
${code}
\`\`\`

Provide:
1. **Performance Analysis**: Current time/space complexity
2. **Optimization Opportunities**: Areas for improvement
3. **Optimized Code**: Improved version with better performance
4. **Complexity Comparison**: Before vs After complexity
5. **Best Practices**: Performance best practices for ${language}

Focus on practical optimizations that improve efficiency.`;

    try {
      const optimization = await callAI(prompt);
      res.json({ 
        success: true, 
        optimization,
        feature: 'optimize'
      });
    } catch (aiError) {
      // Fallback optimization
      const fallbackOptimization = `## ⚡ Code Optimization

**Performance Considerations**:
• Algorithm efficiency (time complexity)
• Memory usage optimization
• Loop optimization techniques
• Data structure selection
• Caching and memoization

**General Optimization Tips**:
1. Use efficient algorithms and data structures
2. Minimize nested loops where possible
3. Cache frequently used calculations
4. Use appropriate data types
5. Avoid unnecessary operations

**${language} Specific**:
• Use built-in methods when available
• Consider async/await for I/O operations
• Optimize object creation and garbage collection

**Note**: AI optimization service temporarily unavailable - general optimization guidelines provided.`;

      res.json({ 
        success: true, 
        optimization: fallbackOptimization,
        feature: 'optimize',
        fallback: true
      });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to optimize code' });
  }
};

// Complete Code Feature
exports.completeCode = async (req, res) => {
  try {
    const { code, language = 'javascript', context } = req.body;
    
    if (!code || !code.trim()) {
      return res.status(400).json({ error: 'Code is required' });
    }

    const prompt = `You are a code completion expert. Complete this ${language} code:

\`\`\`${language}
${code}
\`\`\`

${context ? `Context: ${context}` : ''}

Provide:
1. **Completed Code**: Full working implementation
2. **Added Functionality**: What was added/completed
3. **Explanation**: How the completion works
4. **Usage Example**: How to use the completed code
5. **Alternative Approaches**: Other ways to implement

Make the completion practical and well-structured.`;

    try {
      const completion = await callAI(prompt);
      res.json({ 
        success: true, 
        completion,
        feature: 'complete'
      });
    } catch (aiError) {
      // Fallback completion
      const fallbackCompletion = `## 🔧 Code Completion

**Analysis**: The provided code appears to be incomplete and needs additional implementation.

**Common Completions Needed**:
• Function implementations
• Error handling
• Input validation
• Return statements
• Loop completions
• Conditional logic

**Completion Strategy**:
1. Identify missing functionality
2. Add necessary variables and parameters
3. Implement core logic
4. Add error handling
5. Test with sample inputs

**${language} Best Practices**:
• Follow naming conventions
• Add appropriate comments
• Handle edge cases
• Use proper data types

**Note**: AI completion service temporarily unavailable - general completion guidance provided.`;

      res.json({ 
        success: true, 
        completion: fallbackCompletion,
        feature: 'complete',
        fallback: true
      });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to complete code' });
  }
};