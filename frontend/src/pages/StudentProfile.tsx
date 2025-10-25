
import StudentLayout from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { User, Mail, Calendar, Trophy, BookOpen, Code } from "lucide-react";

const StudentProfile = () => {
  const studentData = {
    name: "John Doe",
    email: "john.doe@example.com",
    studentId: "STU001",
    joinDate: "September 2023",
    totalTests: 12,
    totalChallenges: 8,
    averageScore: 85,
    completionRate: 92
  };

  const achievements = [
    { title: "First Test Completed", date: "Sep 15, 2023", icon: BookOpen },
    { title: "Code Master", date: "Oct 2, 2023", icon: Code },
    { title: "Perfect Score", date: "Oct 15, 2023", icon: Trophy },
  ];

  const recentActivity = [
    { type: "Test", title: "React Fundamentals", score: 88, date: "2 days ago" },
    { type: "Challenge", title: "Array Algorithms", status: "Completed", date: "5 days ago" },
    { type: "Test", title: "JavaScript ES6+", score: 92, date: "1 week ago" },
  ];

  return (
    <StudentLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Profile Header */}
        <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 rounded-xl p-8 text-white shadow-xl">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white/30">
              <User className="w-12 h-12 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-3 bg-gradient-to-r from-white to-cyan-100 bg-clip-text text-transparent">{studentData.name}</h1>
              <div className="flex items-center gap-4 mt-2 text-cyan-100">
                <div className="flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full">
                  <Mail className="w-4 h-4" />
                  <span>{studentData.email}</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {studentData.joinDate}</span>
                </div>
              </div>
              <Badge className="mt-3 bg-white/20 text-white border-white/30">
                ID: {studentData.studentId}
              </Badge>
            </div>
          </div>
        </div>

        {/* Performance Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200 hover:shadow-lg transition-all duration-200">
            <CardContent className="p-6 text-center">
              <div className="bg-blue-100 rounded-full p-3 w-fit mx-auto mb-3">
                <BookOpen className="w-8 h-8 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-blue-900">{studentData.totalTests}</div>
              <div className="text-sm text-blue-700 font-medium">Tests Completed</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 hover:shadow-lg transition-all duration-200">
            <CardContent className="p-6 text-center">
              <div className="bg-green-100 rounded-full p-3 w-fit mx-auto mb-3">
                <Code className="w-8 h-8 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-green-900">{studentData.totalChallenges}</div>
              <div className="text-sm text-green-700 font-medium">Challenges Solved</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200 hover:shadow-lg transition-all duration-200">
            <CardContent className="p-6 text-center">
              <div className="bg-yellow-100 rounded-full p-3 w-fit mx-auto mb-3">
                <Trophy className="w-8 h-8 text-yellow-600" />
              </div>
              <div className="text-2xl font-bold text-yellow-900">{studentData.averageScore}%</div>
              <div className="text-sm text-yellow-700 font-medium">Average Score</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-cyan-50 to-blue-50 border-cyan-200 hover:shadow-lg transition-all duration-200">
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-cyan-900 mb-2">{studentData.completionRate}%</div>
              <div className="text-sm text-cyan-700 font-medium mb-3">Completion Rate</div>
              <Progress value={studentData.completionRate} className="h-2" />
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Achievements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Achievements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {achievements.map((achievement, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
                  <div className="w-10 h-10 bg-yellow-600 rounded-full flex items-center justify-center">
                    <achievement.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{achievement.title}</h3>
                    <p className="text-sm text-gray-600">{achievement.date}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">{activity.title}</h3>
                    <p className="text-sm text-gray-600">{activity.type} • {activity.date}</p>
                  </div>
                  <div className="text-right">
                    {activity.type === "Test" ? (
                      <Badge variant="secondary">{activity.score}%</Badge>
                    ) : (
                      <Badge variant="outline">Completed</Badge>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </StudentLayout>
  );
};

export default StudentProfile;
