import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Code, TrendingUp, Shield, ArrowRight, Play, Star, Zap, Brain, Users, Award, CheckCircle, Globe, Clock, Target, BookOpen, PenTool, BarChart3, Cpu, GraduationCap, Trophy, Lightbulb, Rocket } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

const Index = () => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselItems.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const carouselItems = [
    {
      icon: Brain,
      title: "AI-Powered Question Generation",
      description: "Generate unlimited MCQ and coding questions using advanced AI algorithms. Adaptive difficulty levels and contextual problem scenarios.",
      gradient: "from-purple-500 to-pink-500",
      stats: "10K+ Questions Generated Daily"
    },
    {
      icon: Code,
      title: "Multi-Language Code Compiler",
      description: "Real-time code execution supporting Java, Python, C++, and C. Instant feedback with comprehensive test case evaluation.",
      gradient: "from-blue-500 to-cyan-500",
      stats: "15+ Programming Languages"
    },
    {
      icon: BarChart3,
      title: "Advanced Analytics Dashboard",
      description: "Comprehensive performance tracking, detailed reports, and predictive insights for student assessment outcomes.",
      gradient: "from-green-500 to-emerald-500",
      stats: "Real-time Performance Metrics"
    },
    {
      icon: Shield,
      title: "Section-Based Testing System",
      description: "Timed sections with automatic progression, anti-cheating measures, and secure assessment environment.",
      gradient: "from-orange-500 to-red-500",
      stats: "99.9% Security Compliance"
    },
    {
      icon: Users,
      title: "Course Management System",
      description: "Complete LMS with gamification, badges, leaderboards, and comprehensive student progress tracking.",
      gradient: "from-indigo-500 to-purple-500",
      stats: "Unlimited Course Creation"
    },
    {
      icon: Rocket,
      title: "Enterprise-Grade Platform",
      description: "Scalable architecture supporting thousands of concurrent users with automated report generation and Excel exports.",
      gradient: "from-teal-500 to-blue-500",
      stats: "10K+ Concurrent Users"
    }
  ];

  const features = [
    {
      icon: Sparkles,
      title: "AI Question Generator",
      description: "Intelligent question creation with contextual scenarios and adaptive difficulty levels for unlimited practice sessions."
    },
    {
      icon: Code,
      title: "Code Compiler & Evaluator",
      description: "Multi-language support with real-time compilation, automated testing, and detailed performance analytics."
    },
    {
      icon: TrendingUp,
      title: "Performance Analytics",
      description: "Comprehensive dashboards with student progress tracking, detailed reports, and predictive learning insights."
    },
    {
      icon: Shield,
      title: "Secure Assessment Environment",
      description: "Section-based testing with automatic timers, anti-cheating measures, and secure data management."
    }
  ];

  const stats = [
    { number: "50+", label: "Educational Institutions", icon: "🏛️" },
    { number: "5K+", label: "Active Students", icon: "👨🎓" },
    { number: "100K+", label: "Tests Conducted", icon: "📊" },
    { number: "99.8%", label: "System Reliability", icon: "⚡" }
  ];

  const benefits = [
    {
      icon: "🚀",
      title: "Instant Deployment",
      description: "Quick setup with automated database initialization and comprehensive documentation for immediate use."
    },
    {
      icon: "🔮",
      title: "Modern Technology Stack",
      description: "Built with React, Node.js, MySQL, and AI integration for scalable and maintainable architecture."
    },
    {
      icon: "🎯",
      title: "Comprehensive Features",
      description: "Complete assessment solution with MCQ tests, coding challenges, AI practice, and detailed analytics."
    }
  ];

  const testimonials = [
    {
      name: "Dr. Rajesh Kumar",
      role: "Head of Computer Science, VIT University",
      content: "AccessCore Pro revolutionized our assessment process. The AI-powered question generation and real-time analytics provide invaluable insights into student performance.",
      rating: 5
    },
    {
      name: "Prof. Priya Sharma",
      role: "Dean of Engineering, SRM Institute",
      content: "The coding platform with multi-language support has transformed how we conduct programming assessments. Students love the instant feedback system.",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen gradient-bg font-inter overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -inset-10 opacity-20">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#32CBFF] rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
          <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-[#44F9FA] rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-[#0049CD] rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
        </div>
      </div>

      {/* Header */}
      <header className="relative z-10 gradient-card border-b border-[#32CBFF]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className={`flex items-center space-x-4 transition-all duration-1000 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center">
                <img
                  src="/AccessCore-Pro-logo.png"
                  alt="AccessCore Pro"
                  className="w-20 h-20 object-contain"
                />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gradient tracking-tight">AccessCore Pro</h1>
                <p className="text-[#041B5D]/70 text-sm font-medium flex items-center gap-2">
                  <GraduationCap className="w-4 h-4" />
                  Smart Learning & Assessment Platform
                </p>
              </div>
            </div>
            <div className={`flex items-center gap-4 transition-all duration-1000 delay-300 ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-10 opacity-0'}`}>
              <Button 
                variant="outline"
                className="border-[#32CBFF]/50 text-[#041B5D] hover:bg-[#32CBFF]/20 backdrop-blur-sm"
              >
                <BookOpen className="w-4 h-4 mr-2" />
                Documentation
              </Button>
              <Button 
                onClick={() => navigate("/login")} 
                className="gradient-button font-semibold px-8 py-3 rounded-xl shadow-2xl hover:shadow-[#0049CD]/25 transition-all duration-300 hover:scale-105"
              >
                Access Platform
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className={`text-center mb-20 transition-all duration-1000 delay-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <div className="inline-flex items-center gap-2 gradient-card rounded-full px-6 py-3 mb-8 border border-[#32CBFF]/30">
            <Trophy className="w-5 h-5 text-[#0049CD]" />
            <span className="text-[#041B5D] font-medium">Powered by Advanced AI Technology</span>
          </div>
          <h2 className="text-6xl md:text-7xl font-bold text-[#041B5D] mb-8 leading-tight">
            Next-Generation
            <span className="text-gradient"> Assessment</span>
            <br />Platform
          </h2>
          <p className="text-xl text-[#041B5D]/70 mb-12 max-w-4xl mx-auto leading-relaxed">
            Comprehensive learning and assessment solution featuring AI-powered question generation, 
            multi-language code compilation, real-time analytics, and enterprise-grade security.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button 
              size="lg" 
              onClick={() => navigate("/login")}
              className="gradient-button text-lg px-12 py-6 rounded-2xl shadow-2xl hover:shadow-[#0049CD]/25 transition-all duration-300 hover:scale-105 font-semibold"
            >
              🎓 Student Portal
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={() => navigate("/login")}
              className="text-lg px-12 py-6 rounded-2xl border-2 border-[#32CBFF]/50 text-[#041B5D] hover:bg-[#32CBFF]/20 backdrop-blur-sm transition-all duration-300 hover:scale-105 font-semibold"
            >
              👨💼 Admin Dashboard
            </Button>
          </div>
        </div>

        {/* 3D Carousel Section */}
        <div className={`mb-20 transition-all duration-1000 delay-600 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <div className="text-center mb-16">
            <h3 className="text-6xl md:text-7xl font-bold text-[#041B5D] mb-6 leading-tight">
              Platform <span className="text-gradient">Features</span>
            </h3>
            <p className="text-2xl md:text-3xl text-[#041B5D]/70 max-w-4xl mx-auto leading-relaxed font-medium">
              Explore our comprehensive suite of advanced educational tools and technologies
            </p>
          </div>
          
          <div className="relative h-[500px] overflow-hidden">
            <div className="flex items-center justify-center h-full perspective-1000">
              {carouselItems.map((item, index) => {
                const isActive = index === currentSlide;
                const isPrev = index === (currentSlide - 1 + carouselItems.length) % carouselItems.length;
                const isNext = index === (currentSlide + 1) % carouselItems.length;
                
                let transform = 'translateX(100%) rotateY(45deg) scale(0.8)';
                let zIndex = 1;
                let opacity = 0.3;
                
                if (isActive) {
                  transform = 'translateX(0%) rotateY(0deg) scale(1)';
                  zIndex = 10;
                  opacity = 1;
                } else if (isPrev) {
                  transform = 'translateX(-80%) rotateY(-45deg) scale(0.8)';
                  zIndex = 5;
                  opacity = 0.6;
                } else if (isNext) {
                  transform = 'translateX(80%) rotateY(45deg) scale(0.8)';
                  zIndex = 5;
                  opacity = 0.6;
                }
                
                return (
                  <Card 
                    key={index}
                    className={`absolute w-96 h-[450px] transition-all duration-700 ease-in-out cursor-pointer hover:scale-105`}
                    style={{
                      transform,
                      zIndex,
                      opacity,
                      transformStyle: 'preserve-3d'
                    }}
                    onClick={() => setCurrentSlide(index)}
                  >
                    <CardContent className={`h-full p-6 bg-gradient-to-br ${item.gradient} text-white rounded-2xl flex flex-col justify-center items-center text-center shadow-2xl`}>
                      <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm">
                        <item.icon className="w-8 h-8 text-white" />
                      </div>
                      <h4 className="text-xl font-bold mb-3 leading-tight">{item.title}</h4>
                      <p className="text-white/90 text-sm leading-relaxed mb-4 px-2">{item.description}</p>
                      <div className="text-xs bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm font-medium">
                        {item.stats}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
            
            {/* Carousel Indicators */}
            <div className="flex justify-center mt-12 gap-2">
              {carouselItems.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentSlide ? 'bg-[#0049CD] scale-125' : 'bg-[#32CBFF]/50 hover:bg-[#32CBFF]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className={`grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20 transition-all duration-1000 delay-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          {features.map((feature, index) => (
            <Card key={index} className="gradient-card hover:shadow-xl transition-all duration-500 hover:scale-105 group border border-[#32CBFF]/30">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-[#0049CD] to-[#32CBFF] rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-[#041B5D] mb-4">{feature.title}</h3>
                <p className="text-[#041B5D]/70 leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Stats Section */}
        <div className={`gradient-card rounded-3xl p-12 mb-20 border border-[#32CBFF]/30 transition-all duration-1000 delay-900 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, index) => (
              <div key={index} className="group">
                <div className="text-6xl mb-4">{stat.icon}</div>
                <div className="text-4xl font-bold text-[#041B5D] mb-2 group-hover:scale-110 transition-transform duration-300">{stat.number}</div>
                <div className="text-[#041B5D]/70 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Technical Partner Section */}
        <div className={`mb-20 transition-all duration-1000 delay-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <div className="gradient-card rounded-3xl p-12 border border-[#32CBFF]/30 text-center">
            <div className="flex items-center justify-center gap-4 mb-6">
              <Lightbulb className="w-8 h-8 text-[#0049CD]" />
              <h3 className="text-3xl font-bold text-[#041B5D]">Technical Partner</h3>
            </div>
            <div className="text-4xl font-bold text-gradient mb-4">Shivore Business and Solutions</div>
            <p className="text-lg text-[#041B5D]/70 max-w-2xl mx-auto leading-relaxed">
              Partnering with industry leaders to deliver cutting-edge educational technology solutions 
              with enterprise-grade reliability and innovation.
            </p>
          </div>
        </div>

        {/* Benefits Section */}
        <div className={`mb-20 transition-all duration-1000 delay-1100 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <div className="text-center mb-16">
            <h3 className="text-5xl font-bold text-[#041B5D] mb-6">Why Choose AccessCore Pro?</h3>
            <p className="text-xl text-[#041B5D]/70 max-w-3xl mx-auto leading-relaxed">
              Built with modern technology stack and comprehensive features for educational excellence
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => (
              <div key={index} className="text-center p-8 gradient-card rounded-2xl hover:shadow-xl transition-all duration-500 hover:scale-105 group border border-[#32CBFF]/30">
                <div className="text-6xl mb-6 group-hover:scale-110 transition-transform duration-300">{benefit.icon}</div>
                <h4 className="text-2xl font-bold text-[#041B5D] mb-4">{benefit.title}</h4>
                <p className="text-[#041B5D]/70 leading-relaxed">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonials */}
        <div className={`mb-20 transition-all duration-1000 delay-1300 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <div className="text-center mb-16">
            <h3 className="text-5xl font-bold text-[#041B5D] mb-6">Trusted by Educators</h3>
            <p className="text-xl text-[#041B5D]/70">See what leading institutions say about AccessCore Pro</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="gradient-card hover:shadow-xl transition-all duration-500 border border-[#32CBFF]/30">
                <CardContent className="p-8">
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-[#32CBFF] fill-current" />
                    ))}
                  </div>
                  <p className="text-[#041B5D]/80 mb-6 italic leading-relaxed">"{testimonial.content}"</p>
                  <div>
                    <div className="text-[#041B5D] font-semibold">{testimonial.name}</div>
                    <div className="text-[#041B5D]/60 text-sm">{testimonial.role}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className={`text-center gradient-card rounded-3xl p-16 border border-[#32CBFF]/30 transition-all duration-1000 delay-1500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <h3 className="text-5xl font-bold text-[#041B5D] mb-6">Ready to Experience the Future?</h3>
          <p className="text-xl text-[#041B5D]/70 mb-10 max-w-3xl mx-auto">
            Join educational institutions using AccessCore Pro for comprehensive assessment and learning management
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button 
              size="lg"
              onClick={() => navigate("/login")}
              className="gradient-button text-lg px-12 py-6 rounded-2xl shadow-2xl hover:shadow-[#0049CD]/25 transition-all duration-300 hover:scale-105 font-semibold"
            >
              Get Started Now
              <Rocket className="w-5 h-5 ml-2" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="text-lg px-12 py-6 rounded-2xl border-2 border-[#32CBFF]/50 text-[#041B5D] hover:bg-[#32CBFF]/20 backdrop-blur-sm transition-all duration-300 hover:scale-105 font-semibold"
            >
              View Features
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 gradient-card border-t border-[#32CBFF]/30 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-xl flex items-center justify-center">
                <img src="/AccessCore-Pro-logo.png" alt="AccessCore Pro" className="w-16 h-16 object-contain" />
              </div>
              <span className="text-2xl font-bold text-gradient">AccessCore Pro</span>
            </div>
            <p className="text-[#041B5D]/70 mb-6">Smart Learning & Assessment Platform | Technical Partner: Shivore Business and Solutions</p>
            <div className="flex justify-center gap-8 text-[#041B5D]/60">
              <span>© 2024 AccessCore Pro. All rights reserved.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;