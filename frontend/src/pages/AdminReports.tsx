import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  FileText, 
  Users, 
  TrendingUp, 
  CheckCircle,
  Search,
  Eye,
  Download,
  Calendar,
  Award,
  XCircle
} from "lucide-react";
import { useState, useEffect } from "react";
import { API_BASE_URL } from "@/config/api";
import axios from "axios";
import { toast } from "@/hooks/use-toast";

interface StudentResult {
  studentId: string;
  studentName: string;
  studentEmail: string;
  sinNumber: string;
  department: string;
  totalScore: number;
  maxScore: number;
  percentage: number;
  completedAt: string;
  status: string;
}

interface TestSummary {
  testId: string;
  testName: string;
  totalStudents: number;
  passedStudents: number;
  failedStudents: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  lastCompleted: string;
}

const AdminReports = () => {
  const [testSummaries, setTestSummaries] = useState<TestSummary[]>([]);
  const [selectedTest, setSelectedTest] = useState<TestSummary | null>(null);
  const [studentResults, setStudentResults] = useState<StudentResult[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [showDetails, setShowDetails] = useState(false);

  const fetchTestReports = async () => {
    try {
      setLoading(true);
      console.log('🔍 Fetching test reports from new API...');
      
      const response = await axios.get(`${API_BASE_URL}/api/admin/test-reports`);
      
      if (response.data && response.data.success) {
        setTestSummaries(response.data.testSummary || []);
        console.log(`✅ Loaded ${response.data.testSummary?.length || 0} test summaries`);
        
        toast({
          title: "Success",
          description: `Loaded ${response.data.testSummary?.length || 0} tests successfully.`,
        });
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('❌ Error fetching test reports:', error);
      toast({
        title: "Error",
        description: "Failed to fetch test reports. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTestDetails = async (testId: string) => {
    try {
      console.log(`🔍 Fetching details for test: ${testId}`);
      
      const response = await axios.get(`${API_BASE_URL}/api/admin/test-reports/${testId}`);
      
      if (response.data && response.data.success) {
        setStudentResults(response.data.results || []);
        setSelectedTest(response.data.test);
        setShowDetails(true);
        
        console.log(`✅ Loaded ${response.data.results?.length || 0} student results`);
      } else {
        throw new Error('Failed to fetch test details');
      }
    } catch (error) {
      console.error('❌ Error fetching test details:', error);
      toast({
        title: "Error",
        description: "Failed to fetch test details",
        variant: "destructive"
      });
    }
  };

  const filteredTests = testSummaries.filter(test =>
    test.testName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    test.testId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredStudents = studentResults.filter(student =>
    student.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.studentEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.sinNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    fetchTestReports();
  }, []);

  if (showDetails && selectedTest) {
    return (
      <AdminLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <Button 
                variant="outline" 
                onClick={() => setShowDetails(false)}
                className="mb-4"
              >
                ← Back to Tests
              </Button>
              <h1 className="text-3xl font-bold text-gray-900">
                {selectedTest.testName}
              </h1>
              <p className="text-gray-600 mt-1">Test ID: {selectedTest.testId}</p>
            </div>
          </div>

          {/* Search */}
          <Card>
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search students by name, email, or SIN..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          {/* Student Results */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Student Results
                </div>
                <Badge variant="secondary">
                  {filteredStudents.length} students
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredStudents.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Results Found</h3>
                  <p className="text-gray-500">
                    {searchTerm ? 'No students match your search criteria' : 'No students have completed this test yet'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Table Header */}
                  <div className="grid grid-cols-12 gap-4 p-4 bg-gray-50 rounded-lg font-medium text-sm text-gray-700">
                    <div className="col-span-3">Student Information</div>
                    <div className="col-span-2">Department & SIN</div>
                    <div className="col-span-2">Score</div>
                    <div className="col-span-2">Percentage</div>
                    <div className="col-span-2">Completed</div>
                    <div className="col-span-1">Status</div>
                  </div>
                  
                  {/* Table Rows */}
                  {filteredStudents.map((student, index) => (
                    <div key={index} className="grid grid-cols-12 gap-4 p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all">
                      <div className="col-span-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-blue-600 font-semibold text-sm">
                              {student.studentName.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">{student.studentName}</h4>
                            <p className="text-sm text-gray-500">{student.studentEmail}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="col-span-2 flex items-center">
                        <div>
                          <p className="font-medium text-gray-900">{student.department}</p>
                          <p className="text-sm text-gray-500">SIN: {student.sinNumber}</p>
                        </div>
                      </div>
                      
                      <div className="col-span-2 flex items-center">
                        <div className="text-center">
                          <div className="text-lg font-bold text-blue-600">
                            {student.totalScore}/{student.maxScore}
                          </div>
                          <p className="text-xs text-gray-500">points</p>
                        </div>
                      </div>
                      
                      <div className="col-span-2 flex items-center">
                        <div className="text-center">
                          <div className={`text-2xl font-bold ${
                            student.percentage >= 80 ? 'text-green-600' :
                            student.percentage >= 60 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {student.percentage}%
                          </div>
                        </div>
                      </div>
                      
                      <div className="col-span-2 flex items-center">
                        <div>
                          <div className="flex items-center gap-1 text-gray-900">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="font-medium">
                              {new Date(student.completedAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500">
                            {new Date(student.completedAt).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      
                      <div className="col-span-1 flex items-center">
                        <Badge className={`${
                          student.percentage >= 60 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {student.percentage >= 60 ? (
                            <>
                              <CheckCircle className="w-3 h-3 mr-1" />
                              PASS
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 mr-1" />
                              FAIL
                            </>
                          )}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Test Reports</h1>
            <p className="text-gray-600 mt-1">View and manage test results with real student information</p>
          </div>
          <Button onClick={fetchTestReports} variant="outline">
            Refresh
          </Button>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Tests</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{testSummaries.length}</p>
                </div>
                <div className="p-3 rounded-full bg-blue-100">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Students</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {testSummaries.reduce((sum, test) => sum + test.totalStudents, 0)}
                  </p>
                </div>
                <div className="p-3 rounded-full bg-green-100">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Passed Students</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {testSummaries.reduce((sum, test) => sum + test.passedStudents, 0)}
                  </p>
                </div>
                <div className="p-3 rounded-full bg-green-100">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Average Score</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {testSummaries.length > 0 ? 
                      Math.round(testSummaries.reduce((sum, test) => sum + test.averageScore, 0) / testSummaries.length) : 0}%
                  </p>
                </div>
                <div className="p-3 rounded-full bg-orange-100">
                  <TrendingUp className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card>
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search tests by name or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Test List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Test Summary
              </div>
              <Badge variant="secondary">
                {filteredTests.length} tests
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-500 mt-4">Loading test reports...</p>
              </div>
            ) : filteredTests.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Tests Found</h3>
                <p className="text-gray-500">
                  {searchTerm ? 'No tests match your search criteria' : 'No test reports available'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Table Header */}
                <div className="grid grid-cols-12 gap-4 p-4 bg-gray-50 rounded-lg font-medium text-sm text-gray-700">
                  <div className="col-span-4">Test Information</div>
                  <div className="col-span-2">Students</div>
                  <div className="col-span-2">Pass Rate</div>
                  <div className="col-span-2">Average Score</div>
                  <div className="col-span-2">Actions</div>
                </div>
                
                {/* Table Rows */}
                {filteredTests.map((test) => (
                  <div key={test.testId} className="grid grid-cols-12 gap-4 p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all">
                    <div className="col-span-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-blue-50 rounded-lg">
                          <FileText className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-1">{test.testName}</h3>
                          <p className="text-sm text-gray-500">ID: {test.testId}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            Last completed: {new Date(test.lastCompleted).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="col-span-2 flex items-center">
                      <div>
                        <div className="text-lg font-bold text-blue-600">
                          {test.totalStudents}
                        </div>
                        <p className="text-xs text-gray-500">
                          {test.passedStudents} passed, {test.failedStudents} failed
                        </p>
                      </div>
                    </div>
                    
                    <div className="col-span-2 flex items-center">
                      <div>
                        <div className={`text-lg font-bold ${
                          (test.passedStudents / test.totalStudents) * 100 >= 70 ? 'text-green-600' :
                          (test.passedStudents / test.totalStudents) * 100 >= 50 ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {Math.round((test.passedStudents / test.totalStudents) * 100)}%
                        </div>
                        <p className="text-xs text-gray-500">pass rate</p>
                      </div>
                    </div>
                    
                    <div className="col-span-2 flex items-center">
                      <div>
                        <div className="text-lg font-bold text-purple-600">
                          {test.averageScore}%
                        </div>
                        <p className="text-xs text-gray-500">
                          Range: {test.lowestScore}% - {test.highestScore}%
                        </p>
                      </div>
                    </div>
                    
                    <div className="col-span-2 flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => fetchTestDetails(test.testId)}
                        className="flex-1"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminReports;