import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import StudentLayout from '@/components/StudentLayout';
import CodingTestPlatform from '@/components/CodingTestPlatform';

const AIPracticeCoding = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [testDuration, setTestDuration] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedData = localStorage.getItem('aiGeneratedQuestions');
    if (!storedData) {
      toast.error('No coding questions found');
      navigate('/ai-practice');
      return;
    }

    try {
      const data = JSON.parse(storedData);
      if (data.questionType !== 'coding' && data.questionType !== 'Coding') {
        console.log('Question type found:', data.questionType);
        toast.error('No coding questions available');
        navigate('/ai-practice');
        return;
      }

      // Transform AI generated questions to match CodingTestPlatform format
      const transformedQuestions = data.questions.map((q, index) => ({
        id: index + 1,
        title: q.title || `Problem ${index + 1}`,
        problemStatement: q.question,
        constraints: q.constraints || 'Standard constraints apply',
        sampleTestCases: q.sampleTestCases || [],
        hiddenTestCases: q.hiddenTestCases || [],
        allowedLanguages: ['python', 'java', 'cpp', 'javascript'],
        marks: 10,
        difficulty: q.difficulty || 'Medium',
        explanation: q.explanation,
        hints: q.hints || []
      }));

      setQuestions(transformedQuestions);
      setTestDuration((data.testDuration || 30));
      setLoading(false);
    } catch (error) {
      console.error('Error parsing AI generated questions:', error);
      toast.error('Failed to load coding questions');
      navigate('/ai-practice');
    }
  }, [navigate]);

  const handleSubmit = (answers) => {
    // Save results and navigate to results page
    const results = {
      testType: 'AI Practice Coding',
      completedAt: new Date().toISOString(),
      answers: answers,
      questions: questions
    };

    // Store results for history
    const existingHistory = JSON.parse(localStorage.getItem('aiPracticeHistory') || '[]');
    const newResult = {
      id: Date.now().toString(),
      prompt: JSON.parse(localStorage.getItem('aiGeneratedQuestions')).prompt,
      questionType: 'coding',
      questionCount: questions.length,
      completedAt: new Date().toISOString(),
      results: results
    };
    
    existingHistory.push(newResult);
    localStorage.setItem('aiPracticeHistory', JSON.stringify(existingHistory));

    toast.success('Coding test completed successfully!');
    navigate('/ai-practice/history');
  };

  if (loading) {
    return (
      <StudentLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading coding questions...</p>
          </div>
        </div>
      </StudentLayout>
    );
  }

  if (questions.length === 0) {
    return (
      <StudentLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-xl font-bold mb-4">No Coding Questions Available</h2>
            <p className="text-gray-600 mb-4">Unable to load coding questions for this test.</p>
            <button 
              onClick={() => navigate('/ai-practice')}
              className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
            >
              Back to AI Practice
            </button>
          </div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <div className="h-screen">
      <CodingTestPlatform
        questions={questions}
        testDuration={testDuration}
        onSubmit={handleSubmit}
        testName="AI Practice Coding Test"
      />
    </div>
  );
};

export default AIPracticeCoding;