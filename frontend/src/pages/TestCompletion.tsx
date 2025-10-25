import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import StudentLayout from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Home, CheckCircle } from "lucide-react";
import { API_BASE_URL } from "@/config/api";

interface TestInfo {
  testId: string;
  testName: string;
  displayResult: boolean;
  resultsReleased: boolean;
}

const TestCompletion = () => {
  const { testId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [testInfo, setTestInfo] = useState<TestInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTestInfo = async () => {
      try {
        if (!testId) {
          setLoading(false);
          return;
        }

        // Fetch test information to check displayResult setting
        const response = await fetch(`${API_BASE_URL}/api/test/${testId}`);
        if (response.ok) {
          const data = await response.json();
          setTestInfo({
            testId: testId,
            testName: data.name || 'Test',
            displayResult: data.displayResult !== undefined ? data.displayResult : true,
            resultsReleased: data.resultsReleased || false
          });
        }
      } catch (error) {
        console.error('Error fetching test info:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTestInfo();
  }, [testId]);

  if (loading) {
    return (
      <StudentLayout>
        <div className="p-6 text-center">Loading...</div>
      </StudentLayout>
    );
  }

  if (!testInfo) {
    return (
      <StudentLayout>
        <div className="p-6 text-center">
          <h2 className="text-xl font-bold mb-4">Test Not Found</h2>
          <Button onClick={() => navigate('/student/assessment')}>Back to Tests</Button>
        </div>
      </StudentLayout>
    );
  }

  // Don't render if we should display results (will redirect)
  if (testInfo.displayResult) {
    return (
      <StudentLayout>
        <div className="p-6 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Redirecting to results...</p>
        </div>
      </StudentLayout>
    );
  }

  // If displayResult is true, redirect to the normal result page
  useEffect(() => {
    if (testInfo?.displayResult) {
      navigate(`/student/test-result/${testId}`);
    }
  }, [testInfo, testId, navigate]);

  // Show completion screen without results
  return (
    <StudentLayout>
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        {/* Completion Header */}
        <div className="bg-gradient-to-br from-green-600 via-green-700 to-green-800 rounded-xl p-8 text-white shadow-xl">
          <div className="text-center">
            <div className="bg-white/10 backdrop-blur-sm rounded-full p-4 w-fit mx-auto mb-4">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-white to-green-100 bg-clip-text text-transparent">
              Test Completed Successfully!
            </h1>
            <p className="text-green-100 text-xl mb-2">{testInfo.testName}</p>
            <p className="text-sm text-green-200">
              Completed on {new Date().toLocaleString()}
            </p>
          </div>
        </div>

        {/* Completion Message */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl text-center flex items-center justify-center gap-2">
              <CheckCircle className="w-6 h-6 text-green-600" />
              Thank You for Taking the Test!
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="bg-blue-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-blue-800 mb-2">
                Your responses have been submitted successfully
              </h3>
              <p className="text-blue-700">
                Your test has been completed and all your answers have been recorded. 
                The results will be made available by your instructor.
              </p>
            </div>

            {testInfo.resultsReleased ? (
              <div className="bg-green-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-green-800 mb-2">
                  📧 Results Available
                </h3>
                <p className="text-green-700 mb-4">
                  Your test results have been released! Check your email for detailed results 
                  or contact your instructor for more information.
                </p>
                <Button 
                  onClick={() => navigate(`/student/test-result/${testId}`)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  View Results
                </Button>
              </div>
            ) : (
              <div className="bg-yellow-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                  ⏳ Results Pending
                </h3>
                <p className="text-yellow-700">
                  Your results are being processed and will be released by your instructor. 
                  You will receive an email notification when the results are available.
                </p>
              </div>
            )}

            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                What's Next?
              </h3>
              <ul className="text-gray-700 text-left space-y-2">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  Check your email for result notifications
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  Contact your instructor if you have any questions
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  Continue with other available tests or assignments
                </li>
              </ul>
            </div>

            <div className="pt-4">
              <Button 
                onClick={() => navigate('/student/assessment')} 
                size="lg"
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Home className="w-5 h-5 mr-2" />
                Back to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Student Information */}
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-sm text-gray-600">
              <p><strong>Student:</strong> {user?.name || user?.fullName || 'Student'}</p>
              <p><strong>Email:</strong> {user?.email || 'Not provided'}</p>
              <p><strong>Test ID:</strong> {testInfo.testId}</p>
              <p><strong>Submission Time:</strong> {new Date().toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
};

export default TestCompletion;