import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Users,
  LogOut,
  TestTube,
  Shield,
  CreditCard,
  FileText,
  ClipboardList,
  Trophy,
  GraduationCap,
  BookOpen,
  Sparkles,
  Settings,
  Bell,
  Search,
  Menu,
  X
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";

interface AdminLayoutProps {
  children: ReactNode;
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { icon: TestTube, label: "Create Assessment", path: "/admin/create-test", badge: "New" },
    { icon: GraduationCap, label: "Course Hub", path: "/admin/courses" },
    { icon: FileText, label: "Assessment Center", path: "/admin/assessment-center" },
    // { icon: BookOpen, label: "Practice Management", path: "/admin/practice-topics" },
    { icon: Shield, label: "Security", path: "/admin/passcode" },
    { icon: CreditCard, label: "License Manager", path: "/admin/license" },
    { icon: ClipboardList, label: "Analytics", path: "/admin/test-reports" },
    { icon: Trophy, label: "Leaderboards", path: "/admin/leaderboard" }
  ];

  const handleLogout = () => {
    navigate("/");
  };

  return (
    <div className="min-h-screen gradient-bg font-inter">
      {/* Header */}
      <header className="gradient-card sticky top-0 z-50 border-b border-[#32CBFF]/30">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden text-[#041B5D] hover:bg-[#32CBFF]/20"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
            <div className="flex items-center space-x-3">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center">
                <img
                  src="/AccessCore-Pro-logo.png"
                  alt="AccessCore Pro"
                  className="w-16 h-16 object-contain"
                />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gradient tracking-tight">
                  AccessCore Pro
                </h1>
                <p className="text-sm text-[#041B5D]/70 font-medium flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Admin Control Center
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center bg-white/80 backdrop-blur-sm rounded-xl px-4 py-2 border border-[#32CBFF]/30">
              <Search className="w-4 h-4 text-[#041B5D]/50 mr-2" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="bg-transparent text-sm outline-none w-48 text-[#041B5D] placeholder:text-[#041B5D]/50"
              />
            </div>
            
            <Button variant="ghost" size="sm" className="relative text-[#041B5D] hover:bg-[#32CBFF]/20">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#0049CD] rounded-full text-xs"></span>
            </Button>
            
            <div className="flex items-center space-x-3">
              <div className="px-4 py-2 accent-bg rounded-xl border border-[#32CBFF]/30">
                <span className="text-sm font-semibold text-[#041B5D]">Administrator</span>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleLogout}
                className="border-[#32CBFF]/50 text-[#041B5D] hover:bg-red-50 hover:text-red-600 hover:border-red-300 transition-all duration-200 font-medium"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-40 w-80 gradient-card border-r border-[#32CBFF]/30 transition-transform duration-300 ease-in-out`}>
          <div className="p-6 pt-8">
            <div className="mb-8">
              <h3 className="text-xs font-bold text-[#041B5D]/60 uppercase tracking-widest mb-6">Navigation</h3>
            </div>
            <nav className="space-y-3">
              {menuItems.map((item) => (
                <Button
                  key={item.path}
                  variant="ghost"
                  className={`w-full justify-start h-14 px-5 rounded-2xl transition-all duration-300 font-medium group relative overflow-hidden ${
                    location.pathname === item.path
                      ? "gradient-button shadow-xl hover:shadow-2xl"
                      : "hover:accent-bg text-[#041B5D] hover:text-[#041B5D] hover:shadow-lg"
                  }`}
                  onClick={() => {
                    navigate(item.path);
                    setSidebarOpen(false);
                  }}
                >
                  <item.icon className="w-5 h-5 mr-4 group-hover:scale-110 transition-transform duration-200" />
                  <span className="font-semibold">{item.label}</span>
                  {item.badge && (
                    <span className={`ml-auto px-2 py-1 text-xs font-bold rounded-full ${
                      item.badge === "AI" ? "bg-gradient-to-r from-[#0049CD] to-[#32CBFF] text-white" :
                      item.badge === "New" ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white" :
                      "bg-[#32CBFF]/20 text-[#041B5D]"
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </Button>
              ))}
            </nav>
            
            <div className="mt-12 p-4 accent-bg rounded-2xl border border-[#32CBFF]/30">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 gradient-button rounded-lg flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span className="font-semibold text-[#041B5D]">Pro Tips</span>
              </div>
              <p className="text-sm text-[#041B5D]/70 leading-relaxed">
                Create comprehensive assessments and manage your platform efficiently!
              </p>
            </div>
          </div>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden" 
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 p-8 bg-gradient-to-br from-white/50 to-[#32CBFF]/5 min-h-screen">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;