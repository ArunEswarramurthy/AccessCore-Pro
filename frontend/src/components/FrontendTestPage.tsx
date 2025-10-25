import React from 'react';
import FrontendSection from './FrontendSection';

const FrontendTestPage: React.FC = () => {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Frontend Development Test</h1>
      
      {/* Use the correct section ID 279 */}
      <FrontendSection 
        sectionId={279} 
        isStudent={false}
      />
    </div>
  );
};

export default FrontendTestPage;