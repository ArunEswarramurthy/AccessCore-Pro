const axios = require('axios');

const OLLAMA_BASE_URL = 'http://localhost:11434';

class OllamaService {
  async generateQuestions(prompt, questionType = 'mcq', count = 5) {
    const systemPrompt = questionType === 'coding' 
      ? `Generate ${count} high-quality coding problems about: ${prompt}. 

Return ONLY a valid JSON array with this exact structure:
[{
  "question": "🔥 Problem Title\n\nDetailed problem description with examples",
  "difficulty": "Easy|Medium|Hard",
  "sampleTestCases": [{"input": "sample input", "output": "expected output"}],
  "hiddenTestCases": [{"input": "test input", "output": "test output"}],
  "constraints": "📏 Constraints:\n• Constraint details",
  "explanation": "🚀 Solution approach and complexity analysis"
}]`
      : `Generate ${count} educational MCQ questions about: ${prompt}.

Return ONLY a valid JSON array with this exact structure:
[{
  "question": "🤔 Engaging question about the topic",
  "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
  "correctAnswer": "A",
  "explanation": "🎯 Detailed explanation of correct answer and why others are wrong"
}]`;

    try {
      const response = await axios.post(`${OLLAMA_BASE_URL}/api/generate`, {
        model: 'llama3.2:3b',
        prompt: systemPrompt,
        stream: false,
        options: { 
          temperature: 0.7,
          max_tokens: 1000
        }
      });

      return this.parseResponse(response.data.response, questionType);
    } catch (error) {
      console.error('Ollama error:', error);
      return this.getFallbackQuestions(questionType, count);
    }
  }

  async chatWithStudent(message, context = '') {
    try {
      // First check if Ollama is available
      await axios.get(`${OLLAMA_BASE_URL}/api/tags`, { timeout: 3000 });
      
      const educationalPrompt = `You are an expert programming tutor. Answer the student's question clearly and educationally.

Student asks: "${message}"

Provide a helpful response with:
- Clear explanation
- Code examples if relevant
- Practical tips
- Keep it concise but informative

Response:`;

      const response = await axios.post(`${OLLAMA_BASE_URL}/api/generate`, {
        model: 'llama3.2:3b',
        prompt: educationalPrompt,
        stream: false,
        options: { 
          temperature: 0.7,
          num_predict: 300
        }
      }, { timeout: 15000 });

      const aiResponse = response.data.response;
      if (aiResponse && aiResponse.trim().length > 10) {
        return aiResponse.trim();
      } else {
        throw new Error('Empty response from Ollama');
      }
    } catch (error) {
      console.error('Ollama chat error:', error.message);
      
      // Provide topic-specific fallback based on the question
      const lowerMessage = message.toLowerCase();
      
      if (lowerMessage.includes('array')) {
        return `## 📊 **Arrays in Programming**

**What is an Array?**
An array is a data structure that stores multiple elements of the same type in a contiguous memory location.

**Key Characteristics:**
• Fixed size (in most languages)
• Elements accessed by index (0, 1, 2...)
• Same data type for all elements
• Fast random access O(1)

**Example in Java:**
\`\`\`java
// Declaration and initialization
int[] numbers = {10, 20, 30, 40, 50};

// Accessing elements
System.out.println(numbers[0]); // Output: 10
System.out.println(numbers[2]); // Output: 30

// Modifying elements
numbers[1] = 25;

// Array length
System.out.println(numbers.length); // Output: 5
\`\`\`

**Common Operations:**
• **Access**: array[index]
• **Modify**: array[index] = value
• **Length**: array.length
• **Iterate**: for loops or enhanced for loops

**💡 Pro Tips:**
• Array indices start from 0
• Be careful of ArrayIndexOutOfBoundsException
• Use ArrayList for dynamic sizing

Would you like to know about specific array operations or algorithms?`;
      }
      
      if (lowerMessage.includes('java')) {
        return `## ☕ **Java Programming Fundamentals**

**What is Java?**
Java is a popular, object-oriented programming language known for "write once, run anywhere" capability.

**Key Features:**
• **Platform Independent**: Runs on any device with JVM
• **Object-Oriented**: Everything is an object
• **Strongly Typed**: Variables must be declared with types
• **Automatic Memory Management**: Garbage collection

**Basic Java Structure:**
\`\`\`java
public class HelloWorld {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}
\`\`\`

**Core Concepts:**
• **Classes**: Blueprints for objects
• **Objects**: Instances of classes
• **Methods**: Functions that belong to classes
• **Variables**: Store data

**Data Types:**
• **Primitive**: int, double, boolean, char
• **Reference**: String, Arrays, Objects

**💡 Getting Started:**
1. Install JDK (Java Development Kit)
2. Write code in .java files
3. Compile with javac
4. Run with java command

What specific Java topic would you like to explore?`;
      }
      
      throw new Error('Local LLM unavailable');
    }
  }

  parseResponse(text, questionType) {
    try {
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      return jsonMatch ? JSON.parse(jsonMatch[0]) : this.getFallbackQuestions(questionType, 1);
    } catch {
      return this.getFallbackQuestions(questionType, 1);
    }
  }

  getFallbackQuestions(type, count) {
    return type === 'coding' ? [{
      question: "🔥 Array Sum Calculator\n\nWrite a function to find the sum of all elements in an array.\n\n📥 Input: Array of integers\n📤 Output: Sum of all elements\n\n💡 Example:\nInput: [1, 2, 3, 4, 5]\nOutput: 15",
      difficulty: "Easy",
      sampleTestCases: [{ input: "5\n1 2 3 4 5", output: "15" }],
      hiddenTestCases: [{ input: "3\n10 20 30", output: "60" }],
      constraints: "📏 Constraints:\n• 1 ≤ n ≤ 1000\n• -10^6 ≤ arr[i] ≤ 10^6",
      explanation: "🚀 Solution Approach:\n1. Initialize sum = 0\n2. Iterate through each element\n3. Add element to sum\n4. Return final sum\n\nTime Complexity: O(n)\nSpace Complexity: O(1)"
    }] : [{
      question: "🤔 What is the time complexity of binary search algorithm?",
      options: ["A) 📈 O(n) - Linear time", "B) 📊 O(log n) - Logarithmic time", "C) 📉 O(n²) - Quadratic time", "D) ⚡ O(1) - Constant time"],
      correctAnswer: "B",
      explanation: "🎯 Correct Answer: B\n\n✅ Binary search has O(log n) time complexity because:\n• It divides the search space in half with each comparison\n• For n elements, it needs at most log₂(n) comparisons\n• Example: 1000 elements need only ~10 comparisons\n\n💡 Key insight: This efficiency only works on sorted arrays!"
    }];
  }
}

module.exports = new OllamaService();