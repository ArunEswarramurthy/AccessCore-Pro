import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster as HotToaster } from 'react-hot-toast';
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import Index from "./pages/Index";
import Login from "./pages/Login";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import MCQTest from "./pages/MCQTest";
import CodeChallenge from "./pages/CodeChallenge";
import StudentProfile from "./pages/StudentProfile";
import MCQManagement from "./pages/MCQManagement";
import StudentManagement from "./pages/StudentManagement";
import StudentPractice from "./pages/StudentPractice";
import AdminChallenges from "./pages/AdminChallenges";
import AdminAnalytics from "./pages/AdminAnalytics";
import StudentTests from "./pages/StudentTests";
import StudentChallenges from "./pages/StudentChallenges";
import StudentAssessment from "./pages/StudentAssessment";
import CreateTest from "./pages/CreateTest";
import AdminPasscode from "./pages/AdminPasscode";
import AdminLicense from "./pages/AdminLicense";
import AdminPractice from "./pages/AdminPractice";
import AdminPracticeTopics from "./pages/AdminPracticeTopics";
import StudentPracticeTopics from "./pages/StudentPracticeTopics";
import PracticeTestInterface from "./pages/PracticeTestInterface";
import PracticeTestResult from "./pages/PracticeTestResult";

import PracticeTest from "./pages/PracticeTest";
import UploadQuestions from "./pages/UploadQuestions";
import AdminAssessmentCenter from "./pages/AdminAssessmentCenter";
import AdminReports from "./pages/AdminReports";
import TestResult from "./pages/TestResult";
import TestCompletion from "./pages/TestCompletion";
import TestListPage from "./pages/admin/TestListPage";
import TestReportPage from "./pages/admin/TestReportPage";
import PracticeResult from "./pages/PracticeResult";

import QuestionTemplate from "./pages/QuestionTemplate";
import NotFound from "./pages/NotFound";
import StudentReports from "./pages/StudentReports";
import StudentLeaderboard from "./pages/StudentLeaderboard";
import AdminLeaderboard from "./pages/AdminLeaderboard";
import CompilerTest from "./pages/CompilerTest";
import SectionTest from "./pages/SectionTest";
import CodingTest from "./pages/CodingTest";
import AdminTestReports from "./pages/AdminTestReports";
import AdminTestStudents from "./pages/AdminTestStudents";
import CodingResultsDemo from "./pages/CodingResultsDemo";

import PracticeSession from "./components/PracticeSession";
import AdminAnalyticsDashboard from "./components/AdminAnalyticsDashboard";
import AdminCourseManagement from "./pages/AdminCourseManagement";
import StudentCourses from "./pages/StudentCourses";
import StudentCourseLearning from "./pages/StudentCourseLearning";
import StudentGamification from "./pages/StudentGamification";
import AIPracticeGenerator from "./components/AIPracticeGenerator";
import AIPracticeMCQ from "./pages/AIPracticeMCQ";
import AIPracticeCoding from "./pages/AIPracticeCoding";
import AIPracticeResult from "./pages/AIPracticeResult";
import AIPracticeHistory from "./pages/AIPracticeHistory";
import PracticeHistory from "./pages/PracticeHistory";
import CodeCompiler from "./pages/CodeCompiler";
import AIAssistant from "./pages/AIAssistant";
import FrontendCodeAssistant from "./pages/FrontendCodeAssistant";
import TestFrontendSection from "./pages/TestFrontendSection";


import { AuthProvider } from "./contexts/AuthContext";
import { autoCleanupOnStart } from "./utils/testResultCleanup";
import { useEffect } from "react";

const queryClient = new QueryClient();

const App = () => {
  // Get the Google Client ID from environment variables
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
  
  // Run cleanup on app start
  useEffect(() => {
    autoCleanupOnStart();
  }, []);

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <HotToaster position="top-right" />
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <AuthProvider>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/login" element={<Login />} />
                <Route path="/student" element={<StudentDashboard />} />
                <Route
                  path="/student/dashboard"
                  element={<StudentDashboard />}
                />
                <Route
                  path="/student/assessment"
                  element={<StudentAssessment />}
                />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/student/test/:testId" element={<MCQTest />} />
                <Route path="/student/section-test/:testId" element={<SectionTest />} />
                <Route path="/student/test/:testId/result" element={<TestResult />} />
                <Route path="/student/test-result/:testId" element={<TestResult />} />
                <Route path="/student/test-completion/:testId" element={<TestCompletion />} />
                <Route path="/student/practice/:topicId/result" element={<PracticeResult />} />
                <Route
                  path="/student/challenge/:challengeId"
                  element={<CodeChallenge />}
                />
                <Route
                  path="/student/mcq-test/:topicId"
                  element={<PracticeTest />}
                />
                <Route path="/student/profile" element={<StudentProfile />} />
                <Route path="/student/tests" element={<StudentTests />} />
                <Route
                  path="/student/challenges"
                  element={<StudentChallenges />}
                />
                <Route path="/student/practice" element={<StudentPractice />} />
                <Route path="/student/practice-topics" element={<StudentPracticeTopics />} />
                <Route path="/student/practice-test" element={<PracticeTestInterface />} />
                <Route path="/student/practice-result" element={<PracticeTestResult />} />
                <Route path="/student/practice-history" element={<PracticeHistory />} />
                <Route path="/student/reports" element={<StudentReports />} />
                <Route path="/student/leaderboard" element={<StudentLeaderboard />} />
                <Route path="/student/compiler" element={<CodeCompiler />} />
                <Route path="/student/ai-assistant" element={<AIAssistant />} />
                <Route path="/student/frontend-code-assistant" element={<FrontendCodeAssistant />} />
                <Route path="/test-frontend" element={<TestFrontendSection />} />
                <Route path="/admin/mcq" element={<MCQManagement />} />
                <Route path="/admin/students" element={<StudentManagement />} />
                <Route path="/admin/challenges" element={<AdminChallenges />} />
                <Route path="/admin/analytics" element={<AdminAnalytics />} />
                <Route path="/admin/create-test" element={<CreateTest />} />
                <Route path="/admin/passcode" element={<AdminPasscode />} />
                <Route path="/admin/license" element={<AdminLicense />} />
                <Route path="/admin/practice" element={<AdminPractice />} />
                <Route path="/admin/practice-topics" element={<AdminPracticeTopics />} />
                <Route path="/admin/upload-questions/:topicId" element={<UploadQuestions />} />
                <Route path="/admin/assessment-center" element={<AdminAssessmentCenter />} />
                <Route path="/admin/reports" element={<AdminReports />} />
                <Route path="/admin/test-reports" element={<AdminReports />} />
                <Route path="/admin/test-reports/:testId" element={<TestReportPage />} />
                <Route path="/admin/test-reports/:testId/students" element={<AdminTestStudents />} />
                <Route path="/admin/leaderboard" element={<AdminLeaderboard />} />
                <Route path="/admin/courses" element={<AdminCourseManagement />} />

                <Route path="/student/courses" element={<StudentCourses />} />
                <Route path="/student/course/:courseId" element={<StudentCourseLearning />} />
                <Route path="/student/achievements" element={<StudentGamification />} />
                <Route path="/student/ai-practice" element={<AIPracticeGenerator />} />
                <Route path="/ai-practice/mcq-test" element={<AIPracticeMCQ />} />
                <Route path="/ai-practice/coding-test" element={<AIPracticeCoding />} />
                <Route path="/ai-practice/result" element={<AIPracticeResult />} />
                <Route path="/ai-practice/history" element={<AIPracticeHistory />} />

                <Route path="/question-template" element={<QuestionTemplate />} />
                <Route path="/compiler-test" element={<CompilerTest />} />
                <Route path="/coding-test/:testId?" element={<CodingTest />} />
                <Route path="/coding-results-demo" element={<CodingResultsDemo />} />

                <Route path="/practice/session" element={<PracticeSession />} />
                <Route path="/admin/practice-analytics" element={<AdminAnalyticsDashboard />} />

                <Route path="*" element={<NotFound />} />
              </Routes>
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </GoogleOAuthProvider>
  );
};

export default App;
