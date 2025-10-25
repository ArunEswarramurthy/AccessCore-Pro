import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ModernCodingPlatform from '@/components/ModernCodingPlatform';
import { toast } from 'react-hot-toast';

const CodingTest = () => {
  const { testId } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [testDuration, setTestDuration] = useState(60);
  const [testName, setTestName] = useState('Coding Assessment');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTestData();
  }, [testId]);

  const loadTestData = async () => {
    try {
      // Check for AI-generated questions first
      const aiQuestions = localStorage.getItem('aiGeneratedQuestions');
      
      if (aiQuestions) {
        const { questions: aiQs, prompt, questionType, testDuration: customDuration } = JSON.parse(aiQuestions);
        
        if (questionType === 'coding' && aiQs?.length > 0) {
          // Convert AI questions to coding platform format
          const formattedQuestions = aiQs.map((q, index) => {
            // Use the title from AI response or extract from question
            let title = q.title || `Problem ${index + 1}`;
            if (title.includes('SCENARIO:')) {
              const titleMatch = title.match(/^([^\n]+)/);
              title = titleMatch ? titleMatch[1].replace(/🏢\s*SCENARIO:\s*/, '').trim() : `Problem ${index + 1}`;
            }
            
            const problemStatement = q.question || 'No problem statement provided';
            
            return {
              id: index + 1,
              title: title,
              problemStatement: problemStatement,
              constraints: q.constraints || 'No specific constraints',
              marks: 10,
              difficulty: q.difficulty || 'Medium',
              allowedLanguages: ["java", "python", "cpp", "c", "javascript"],
              sampleTestCases: q.sampleTestCases && q.sampleTestCases.length > 0 ? q.sampleTestCases.map(tc => ({
                input: tc.input || 'sample input',
                output: tc.output || 'expected output',
                explanation: tc.explanation || undefined
              })) : [{
                input: "Basic test case input",
                output: "Expected output",
                explanation: "Sample test case for validation"
              }, {
                input: "Edge case input", 
                output: "Edge case output",
                explanation: "Test edge case handling"
              }],
              hiddenTestCases: q.hiddenTestCases && q.hiddenTestCases.length > 0 ? q.hiddenTestCases : [
                {input: "test1", output: "result1"},
                {input: "test2", output: "result2"},
                {input: "test3", output: "result3"},
                {input: "test4", output: "result4"},
                {input: "test5", output: "result5"}
              ],
              hints: q.hints && q.hints.length > 0 ? q.hints : [
                "💡 Approach: Break down the problem step by step",
                "💡 Algorithm: Consider the most efficient algorithm",
                "💡 Implementation: Handle edge cases carefully",
                "💡 Testing: Test with sample inputs first",
                "💡 Optimization: Optimize for time and space complexity"
              ],
              explanation: q.explanation || 'Analyze the problem requirements and implement an efficient solution using appropriate algorithms and data structures.'
            };
          });
          
          setQuestions(formattedQuestions);
          setTestName(`AI Practice: ${prompt.substring(0, 50)}${prompt.length > 50 ? '...' : ''}`);
          setTestDuration(customDuration || Math.max(formattedQuestions.length * 20, 30)); // Minimum 30 minutes
          
          console.log('Formatted questions for coding platform:', formattedQuestions);
          setLoading(false);
          toast.success('AI-generated coding test loaded!');
          return;
        }
      }
      
      // Fallback to mock data if no AI questions
      const mockQuestions = [
        {
          id: 1,
          title: "Two Sum Problem",
          problemStatement: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.

Example 1:
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].

Example 2:
Input: nums = [3,2,4], target = 6
Output: [1,2]

Example 3:
Input: nums = [3,3], target = 6
Output: [0,1]`,
          constraints: `2 <= nums.length <= 10^4
-10^9 <= nums[i] <= 10^9
-10^9 <= target <= 10^9
Only one valid answer exists.`,
          marks: 10,
          difficulty: "Easy",
          allowedLanguages: ["java", "python", "cpp", "c", "javascript"],
          sampleTestCases: [
            {
              input: "nums = [2,7,11,15], target = 9",
              output: "[0,1]"
            },
            {
              input: "nums = [3,2,4], target = 6", 
              output: "[1,2]"
            }
          ]
        },
        {
          id: 2,
          title: "Reverse String",
          problemStatement: `Write a function that reverses a string. The input string is given as an array of characters s.

You must do this by modifying the input array in-place with O(1) extra memory.

Example 1:
Input: s = ["h","e","l","l","o"]
Output: ["o","l","l","e","h"]

Example 2:
Input: s = ["H","a","n","n","a","h"]
Output: ["h","a","n","n","a","H"]`,
          constraints: `1 <= s.length <= 10^5
s[i] is a printable ascii character.`,
          marks: 8,
          difficulty: "Easy",
          allowedLanguages: ["java", "python", "cpp", "c", "javascript"],
          sampleTestCases: [
            {
              input: 's = ["h","e","l","l","o"]',
              output: '["o","l","l","e","h"]'
            }
          ]
        },
        {
          id: 3,
          title: "Valid Parentheses",
          problemStatement: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.

Example 1:
Input: s = "()"
Output: true

Example 2:
Input: s = "()[]{}"
Output: true

Example 3:
Input: s = "(]"
Output: false`,
          constraints: `1 <= s.length <= 10^4
s consists of parentheses only '()[]{}'.`,
          marks: 12,
          difficulty: "Medium",
          allowedLanguages: ["java", "python", "cpp", "c", "javascript"],
          sampleTestCases: [
            {
              input: 's = "()"',
              output: 'true'
            },
            {
              input: 's = "()[]{}"',
              output: 'true'
            },
            {
              input: 's = "(]"',
              output: 'false'
            }
          ]
        }
      ];

      setQuestions(mockQuestions);
      setTestName("Sample Coding Test");
      setTestDuration(90); // 90 minutes
      setLoading(false);
      
      toast.success('Sample coding test loaded!');
    } catch (error) {
      console.error('Error loading test:', error);
      toast.error('Failed to load coding test');
      setLoading(false);
    }
  };

  const handleSubmit = async (answers: any) => {
    try {
      console.log('Submitting answers:', answers);
      
      // Calculate score (mock scoring)
      const totalQuestions = questions.length;
      const correctAnswers = Math.floor(Math.random() * totalQuestions); // Mock scoring
      const score = correctAnswers * 10;
      const maxScore = totalQuestions * 10;
      const percentage = Math.round((score / maxScore) * 100);
      
      // Save to AI practice history and download report
      const aiQuestions = localStorage.getItem('aiGeneratedQuestions');
      if (aiQuestions) {
        const { prompt } = JSON.parse(aiQuestions);
        
        const result = {
          id: Date.now().toString(),
          prompt,
          questionType: 'coding',
          questionCount: totalQuestions,
          score,
          maxScore,
          percentage,
          completedAt: new Date().toISOString(),
          duration: testDuration * 60, // Full duration in seconds
          answers
        };
        
        const existingHistory = JSON.parse(localStorage.getItem('aiPracticeHistory') || '[]');
        existingHistory.push(result);
        localStorage.setItem('aiPracticeHistory', JSON.stringify(existingHistory));
        
        // Auto-download PDF report
        const reportData = {
          testType: 'AI Practice Coding Test',
          testName: prompt,
          completedAt: new Date().toLocaleString(),
          score: `${score}/${maxScore}`,
          percentage: `${percentage}%`,
          timeTaken: `${testDuration} minutes`,
          studentName: localStorage.getItem('studentName') || 'Student',
          studentId: localStorage.getItem('studentId') || 'STU001',
          questions: questions.map((q, i) => ({
            question: `${q.title}\n\n${q.problemStatement}`,
            correctAnswer: 'See explanation for approach',
            explanation: `Problem: ${q.title}\nDifficulty: ${q.difficulty}\nMarks: ${q.marks}\n\nYour Submission:\n${answers[i] || 'No submission'}\n\nConstraints:\n${q.constraints}\n\nSample Test Cases:\n${q.sampleTestCases?.map(tc => `Input: ${tc.input}\nOutput: ${tc.output}`).join('\n\n') || 'No test cases'}`
          }))
        };
        
        try {
          // Import the PDF generator dynamically
          import('../utils/pdfReportGenerator').then(({ generatePDFReport }) => {
            const fileName = generatePDFReport(reportData);
            console.log(`PDF report generated: ${fileName}`);
          });
        } catch (error) {
          console.error('PDF generation failed:', error);
        }
      }

      toast.success(`Test completed! Score: ${percentage}% - Report downloaded`);
      
      setTimeout(() => {
        navigate('/ai-practice/history');
      }, 2000);
      
    } catch (error) {
      console.error('Submission error:', error);
      toast.error('Failed to submit test');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading coding test...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <ModernCodingPlatform
        questions={questions}
        testDuration={testDuration}
        onSubmit={handleSubmit}
        testName={testName}
      />
    </div>
  );
};

export default CodingTest;