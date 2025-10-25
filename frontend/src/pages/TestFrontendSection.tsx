import React from 'react';
import StudentLayout from '@/components/StudentLayout';
import FrontendSection from '@/components/FrontendSection';

const TestFrontendSection = () => {
  return (
    <StudentLayout>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-6">Frontend Section Test</h1>
          <FrontendSection
            sectionId={291}
            isStudent={true}
            studentId="test-student-123"
            testSessionId={1}
          />
        </div>
      </div>
    </StudentLayout>
  );
};

export default TestFrontendSection;