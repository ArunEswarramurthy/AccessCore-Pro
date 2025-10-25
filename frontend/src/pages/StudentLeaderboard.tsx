import StudentLayout from "@/components/StudentLayout";
import Leaderboard from "@/components/Leaderboard";

const StudentLeaderboard = () => {
  return (
    <StudentLayout>
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 rounded-xl p-8 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-3 bg-gradient-to-r from-white to-cyan-100 bg-clip-text text-transparent">🏆 Leaderboard</h1>
              <p className="text-cyan-100 text-lg">See how you rank among licensed students</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
              <div className="text-2xl">🏆</div>
            </div>
          </div>
        </div>
        <Leaderboard />
      </div>
    </StudentLayout>
  );
};

export default StudentLeaderboard;