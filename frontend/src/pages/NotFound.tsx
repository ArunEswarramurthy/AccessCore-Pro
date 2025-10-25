import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home, ArrowLeft, Search, Sparkles, Zap } from "lucide-react";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <div className="max-w-2xl mx-auto text-center">
        {/* Animated 404 */}
        <div className="relative mb-8">
          <div className="text-[12rem] md:text-[16rem] font-black text-gradient opacity-20 select-none">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 md:w-40 md:h-40 gradient-button rounded-full flex items-center justify-center animate-pulse">
              <Search className="w-16 h-16 md:w-20 md:h-20 text-white" />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="gradient-card p-8 md:p-12 rounded-3xl border border-[#32CBFF]/30 backdrop-blur-sm">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Zap className="w-6 h-6 text-[#32CBFF]" />
            <h1 className="text-3xl md:text-4xl font-bold text-gradient">
              Oops! Lost in Space
            </h1>
            <Sparkles className="w-6 h-6 text-[#32CBFF]" />
          </div>
          
          <p className="text-lg md:text-xl text-[#041B5D]/70 mb-2 font-medium">
            The page you're looking for has drifted away
          </p>
          <p className="text-sm text-[#041B5D]/50 mb-8">
            Don't worry, even the best explorers sometimes take a wrong turn!
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              onClick={() => navigate('/')}
              className="gradient-button px-8 py-3 text-lg font-semibold shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
            >
              <Home className="w-5 h-5 mr-2" />
              Return to Home
            </Button>
            
            <Button 
              onClick={() => navigate(-1)}
              variant="outline"
              className="border-[#32CBFF]/50 text-[#041B5D] hover:accent-bg px-8 py-3 text-lg font-semibold transition-all duration-300"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Go Back
            </Button>
          </div>

          {/* Decorative Elements */}
          <div className="mt-12 flex justify-center space-x-8 opacity-30">
            <div className="w-3 h-3 bg-[#32CBFF] rounded-full animate-bounce" style={{animationDelay: '0s'}}></div>
            <div className="w-3 h-3 bg-[#44F9FA] rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
            <div className="w-3 h-3 bg-[#0049CD] rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
          </div>
        </div>

        {/* Footer Message */}
        <div className="mt-8 text-center">
          <p className="text-sm text-[#041B5D]/40 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" />
            Powered by AccessCore Pro
            <Sparkles className="w-4 h-4" />
          </p>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
