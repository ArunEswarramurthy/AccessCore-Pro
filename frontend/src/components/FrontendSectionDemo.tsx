import React from 'react';
import FrontendSection from './FrontendSection';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const FrontendSectionDemo: React.FC = () => {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Frontend Development Section Demo</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 mb-4">
            This demo uses Section ID 279 (Frontend Development section).
            Make sure you're logged in as an admin to create questions.
          </p>
          
          {/* Admin view - Create questions */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4">Admin View - Create Frontend Question</h3>
            <FrontendSection 
              sectionId={279} 
              isStudent={false}
            />
          </div>
          
          {/* Student view - Take test */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Student View - Take Frontend Test</h3>
            <FrontendSection 
              sectionId={279} 
              isStudent={true}
              studentId="demo-student"
              testSessionId={1}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FrontendSectionDemo;