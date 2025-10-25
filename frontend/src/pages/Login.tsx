import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Shield, Sparkles, ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";


const Login = () => {
  const navigate = useNavigate();
  const [studentForm, setStudentForm] = useState({ id: "", password: "" });
  const [adminForm, setAdminForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState({ student: false, admin: false });
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (studentForm.id && studentForm.password) {
      try {
        const response = await fetch('http://localhost:5000/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            email: studentForm.id, 
            password: studentForm.password 
          }),
        });
        
        const data = await response.json();
        if (data.success) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          toast.success("Welcome back! Login successful 🎉");
          navigate("/student/dashboard");
        } else {
          toast.error(data.error || "Login failed");
        }
      } catch (error) {
        console.error('Login error:', error);
        toast.error("Connection error. Please try again.");
      }
    } else {
      toast.error("Please fill in all fields");
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (adminForm.email && adminForm.password) {
      try {
        const response = await fetch('http://localhost:5000/api/auth/admin-login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            email: adminForm.email, 
            password: adminForm.password 
          }),
        });
        
        const data = await response.json();
        if (data.success) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          toast.success("Admin access granted! 🚀");
          navigate("/admin/create-test");
        } else {
          toast.error(data.error || "Invalid credentials");
        }
      } catch (error) {
        console.error('Admin login error:', error);
        toast.error("Connection error. Please try again.");
      }
    } else {
      toast.error("Please fill in all fields");
    }
  };



  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4 font-inter overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -inset-10 opacity-10">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#32CBFF] rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
          <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-[#44F9FA] rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-[#0049CD] rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
        </div>
      </div>

      <div className="relative z-10 w-full max-w-lg">
        {/* Header */}
        <div className={`text-center mb-12 transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : '-translate-y-10 opacity-0'}`}>
          <div className="w-20 h-20 rounded-3xl gradient-card flex items-center justify-center mx-auto mb-6 shadow-2xl border border-[#32CBFF]/30">
            <img
              src="/AccessCore-Pro-logo.png"
              alt="AccessCore Pro"
              className="w-12 h-12 object-contain"
            />
          </div>
          <h1 className="text-5xl font-bold text-gradient mb-4 tracking-tight">
            AccessCore Pro
          </h1>
          <p className="text-[#041B5D]/70 text-lg font-medium flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5" />
            Next-Generation Learning Platform
          </p>
        </div>

        {/* Login Card */}
        <Card className={`gradient-card shadow-2xl border border-[#32CBFF]/30 transition-all duration-1000 delay-300 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <CardHeader className="pb-8 pt-10">
            <CardTitle className="text-center text-3xl font-bold text-[#041B5D] tracking-tight">
              Welcome Back
            </CardTitle>
            <p className="text-center text-[#041B5D]/70 mt-3 text-lg">
              Sign in to continue your learning journey
            </p>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <Tabs defaultValue="student" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-8 bg-[#32CBFF]/10 backdrop-blur-sm border border-[#32CBFF]/30">
                <TabsTrigger 
                  value="student" 
                  className="flex items-center gap-2 data-[state=active]:gradient-button data-[state=active]:text-white"
                >
                  <User className="w-4 h-4" />
                  Student
                </TabsTrigger>
                <TabsTrigger 
                  value="admin" 
                  className="flex items-center gap-2 data-[state=active]:gradient-button data-[state=active]:text-white"
                >
                  <Shield className="w-4 h-4" />
                  Admin
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="student">
                <form onSubmit={handleStudentLogin} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="studentId" className="text-[#041B5D] font-medium">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#041B5D]/50 w-5 h-5" />
                      <Input
                        id="studentId"
                        type="email"
                        placeholder="Enter your email"
                        value={studentForm.id}
                        onChange={(e) => setStudentForm({...studentForm, id: e.target.value})}
                        className="pl-12 bg-white/80 backdrop-blur-sm border-[#32CBFF]/30 text-[#041B5D] placeholder:text-[#041B5D]/50 focus:border-[#0049CD] focus:ring-[#0049CD]"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="studentPassword" className="text-[#041B5D] font-medium">SIM Number</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#041B5D]/50 w-5 h-5" />
                      <Input
                        id="studentPassword"
                        type={showPassword.student ? "text" : "password"}
                        placeholder="Enter your SIM number"
                        value={studentForm.password}
                        onChange={(e) => setStudentForm({...studentForm, password: e.target.value})}
                        className="pl-12 pr-12 bg-white/80 backdrop-blur-sm border-[#32CBFF]/30 text-[#041B5D] placeholder:text-[#041B5D]/50 focus:border-[#0049CD] focus:ring-[#0049CD]"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-[#041B5D]/50 hover:text-[#041B5D]"
                        onClick={() => setShowPassword({...showPassword, student: !showPassword.student})}
                      >
                        {showPassword.student ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full gradient-button font-semibold py-4 rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
                  >
                    <User className="w-5 h-5 mr-2" />
                    Sign In as Student
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </form>
              </TabsContent>
              
              <TabsContent value="admin">
                <form onSubmit={handleAdminLogin} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="adminEmail" className="text-[#041B5D] font-medium">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#041B5D]/50 w-5 h-5" />
                      <Input
                        id="adminEmail"
                        type="email"
                        placeholder="Enter your email"
                        value={adminForm.email}
                        onChange={(e) => setAdminForm({...adminForm, email: e.target.value})}
                        className="pl-12 bg-white/80 backdrop-blur-sm border-[#32CBFF]/30 text-[#041B5D] placeholder:text-[#041B5D]/50 focus:border-[#0049CD] focus:ring-[#0049CD]"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="adminPassword" className="text-[#041B5D] font-medium">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#041B5D]/50 w-5 h-5" />
                      <Input
                        id="adminPassword"
                        type={showPassword.admin ? "text" : "password"}
                        placeholder="Enter your password"
                        value={adminForm.password}
                        onChange={(e) => setAdminForm({...adminForm, password: e.target.value})}
                        className="pl-12 pr-12 bg-white/80 backdrop-blur-sm border-[#32CBFF]/30 text-[#041B5D] placeholder:text-[#041B5D]/50 focus:border-[#0049CD] focus:ring-[#0049CD]"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-[#041B5D]/50 hover:text-[#041B5D]"
                        onClick={() => setShowPassword({...showPassword, admin: !showPassword.admin})}
                      >
                        {showPassword.admin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full gradient-button font-semibold py-4 rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
                  >
                    <Shield className="w-5 h-5 mr-2" />
                    Sign In as Admin
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </form>
              </TabsContent>
            </Tabs>


            
            <div className="text-center mt-6">
              <p className="text-sm text-[#041B5D]/70">
                Need help? Contact your system administrator
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className={`text-center mt-8 transition-all duration-1000 delay-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <p className="text-[#041B5D]/60 text-sm">
            © 2024 AccessCore Pro. Transforming education through technology.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;