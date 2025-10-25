import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import StudentLayout from "@/components/StudentLayout";
import { Send, Bot, User, Sparkles, BookOpen, Code, Calculator, Lightbulb, Copy, ThumbsUp, ThumbsDown, RotateCcw, Trash2, Wifi, WifiOff, Settings } from "lucide-react";
import axios from "axios";

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  isTyping?: boolean;
  source?: string;
  fallback?: boolean;
}

const AIAssistant = () => {
  const [llmMode, setLlmMode] = useState<'online' | 'offline'>('online');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "🤖 **Hello! I'm your Advanced AI Learning Assistant!** 🎓\n\n## ✨ **What I Can Help You With**\n\n### 💻 **Programming & Computer Science**\n• **Languages**: Python, Java, JavaScript, C++, C#, Go, Rust\n• **Web Development**: HTML, CSS, React, Node.js, APIs\n• **Data Structures**: Arrays, Trees, Graphs, Hash Tables\n• **Algorithms**: Sorting, Searching, Dynamic Programming\n• **Software Engineering**: Design patterns, testing, debugging\n\n### 📊 **Mathematics & Sciences**\n• **Pure Math**: Algebra, Calculus, Linear Algebra, Statistics\n• **Applied Math**: Discrete Math, Probability, Number Theory\n• **Physics**: Mechanics, Thermodynamics, Electromagnetism\n\n### 🎯 **Study & Learning Skills**\n• **Study Techniques**: Active recall, spaced repetition, Pomodoro\n• **Exam Preparation**: Strategy, time management, stress reduction\n• **Problem Solving**: Step-by-step approaches, debugging methods\n\n## 🚀 **How I Help (ChatGPT-Quality)**\n\n✅ **Comprehensive Explanations**: Detailed, step-by-step breakdowns\n✅ **Multiple Examples**: Real-world applications and code samples\n✅ **Visual Learning**: Well-formatted code, tables, structured content\n✅ **Best Practices**: Industry standards and proven techniques\n✅ **Interactive Learning**: Follow-up questions and practice problems\n\n## 💡 **Try These Sample Questions**\n\n**Programming**:\n• \"Explain Java OOP concepts with detailed examples\"\n• \"How do I implement a binary search algorithm in Python?\"\n• \"What are the differences between REST and GraphQL?\"\n\n**Mathematics**:\n• \"Solve this calculus problem step by step\"\n• \"Explain statistics concepts with real examples\"\n• \"How do I approach algebra word problems?\"\n\n**Study Skills**:\n• \"Create an effective study plan for my exams\"\n• \"How can I improve my problem-solving skills?\"\n• \"What are the best techniques for memorizing code syntax?\"\n\n**What would you like to explore today?** I'm ready to provide detailed, well-structured explanations! 🚀📚",
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    // Add typing indicator
    const typingMessage: Message = {
      id: 'typing',
      text: '',
      sender: 'ai',
      timestamp: new Date(),
      isTyping: true
    };
    setMessages(prev => [...prev, typingMessage]);

    try {
      const response = await axios.post('http://localhost:5000/api/student-chat/chat', {
        message: input,
        context: 'ai-assistant',
        llmMode: llmMode
      });

      // Remove typing indicator
      setMessages(prev => prev.filter(msg => msg.id !== 'typing'));

      // Decode HTML entities in response
      const decodeHtmlEntities = (text: string) => {
        const textarea = document.createElement('textarea');
        textarea.innerHTML = text;
        return textarea.value;
      };
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: decodeHtmlEntities(response.data.response || "I'm here to help with your studies! Ask me about any subject."),
        sender: 'ai',
        timestamp: new Date(),
        source: response.data.source,
        fallback: response.data.fallback
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      // Remove typing indicator
      setMessages(prev => prev.filter(msg => msg.id !== 'typing'));

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "🤖 **I'm here to help with your studies!** 📚\n\n## ✨ **I can assist you with:**\n\n### 💻 **Programming & Technology**\n• Python, Java, JavaScript, C++, and more\n• Data structures, algorithms, and system design\n• Web development, APIs, and databases\n• Code debugging and optimization\n\n### 📊 **Mathematics & Sciences**\n• Algebra, Calculus, Statistics, Linear Algebra\n• Physics, Chemistry, and Engineering concepts\n• Problem-solving strategies and formulas\n\n### 🎯 **Study & Learning**\n• Effective study techniques and time management\n• Exam preparation and test-taking strategies\n• Memory techniques and learning optimization\n\n**Connection Error**: Please check if the backend server is running and try again.\n\n**What specific topic would you like to explore?** I'll provide detailed, step-by-step explanations with examples! 🚀",
        sender: 'ai',
        timestamp: new Date(),
        source: 'fallback',
        fallback: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: '1',
        text: "🤖 **Welcome back! I'm your Advanced AI Learning Assistant!** 🎓\n\n## 🚀 **Ready to Learn?**\n\nI provide **ChatGPT-quality responses** with:\n• Detailed explanations and examples\n• Well-formatted code snippets\n• Step-by-step problem solving\n• Best practices and tips\n\n**What would you like to explore today?** Ask me about programming, mathematics, study techniques, or any academic topic! 💡📚",
        sender: 'ai',
        timestamp: new Date()
      }
    ]);
  };

  const copyMessage = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const quickPrompts = [
    { icon: Code, text: "Explain Java OOP with detailed examples", color: "bg-blue-500" },
    { icon: Calculator, text: "Solve calculus problems step by step", color: "bg-green-500" },
    { icon: BookOpen, text: "Create effective study strategies", color: "bg-purple-500" },
    { icon: Lightbulb, text: "Help with algorithms and data structures", color: "bg-orange-500" }
  ];

  return (
    <StudentLayout>
      <div className="h-screen flex flex-col bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 p-4 shadow-sm">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">AI Learning Assistant</h1>
                <div className="flex items-center gap-2">
                  <p className="text-sm text-gray-500">Your personal AI tutor for any subject</p>
                  <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                    llmMode === 'online' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {llmMode === 'online' ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                    {llmMode === 'online' ? 'Online AI' : 'Local LLM'}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-gray-100 rounded-lg p-1">
                <Button
                  variant={llmMode === 'online' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setLlmMode('online')}
                  className={`h-8 px-3 text-xs ${
                    llmMode === 'online' 
                      ? 'bg-green-600 text-white hover:bg-green-700' 
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <Wifi className="w-3 h-3 mr-1" />
                  Online
                </Button>
                <Button
                  variant={llmMode === 'offline' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setLlmMode('offline')}
                  className={`h-8 px-3 text-xs ${
                    llmMode === 'offline' 
                      ? 'bg-blue-600 text-white hover:bg-blue-700' 
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <WifiOff className="w-3 h-3 mr-1" />
                  Local
                </Button>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={clearChat}
                className="text-gray-600 hover:text-gray-800"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear
              </Button>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto p-4 space-y-6">
            <style jsx>{`
              .table-container {
                display: table;
                width: 100%;
                border-collapse: collapse;
                margin: 1rem 0;
              }
              .table-row {
                display: table-row;
              }
              .table-cell {
                display: table-cell;
                border: 1px solid #d1d5db;
                padding: 0.5rem;
              }
            `}</style>
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex max-w-3xl ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start space-x-3`}>
                  {/* Avatar */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.sender === 'user' 
                      ? 'bg-blue-600 ml-3' 
                      : 'bg-gradient-to-r from-purple-600 to-blue-600 mr-3'
                  }`}>
                    {message.sender === 'user' ? (
                      <User className="w-4 h-4 text-white" />
                    ) : (
                      <Bot className="w-4 h-4 text-white" />
                    )}
                  </div>

                  {/* Message Content */}
                  <div className={`rounded-2xl p-4 shadow-sm ${
                    message.sender === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-gray-200 text-gray-800'
                  }`}>
                    {message.isTyping ? (
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                        </div>
                        <span className="text-sm text-gray-500">AI is thinking...</span>
                      </div>
                    ) : (
                      <>
                        <div className="leading-relaxed">
                          {message.text.split('```').map((part, index) => {
                            if (index % 2 === 1) {
                              // Code block with language detection
                              const lines = part.split('\n');
                              const firstLine = lines[0];
                              const isLanguageSpecified = ['java', 'python', 'javascript', 'cpp', 'c', 'sql', 'html', 'css'].includes(firstLine.toLowerCase());
                              const codeContent = isLanguageSpecified ? lines.slice(1).join('\n') : part;
                              const language = isLanguageSpecified ? firstLine.toLowerCase() : 'code';
                              
                              return (
                                <div key={index} className="my-4">
                                  <div className="bg-gray-800 text-gray-300 px-3 py-2 text-xs font-medium rounded-t-lg border-b border-gray-600">
                                    <span className="text-blue-400">{language}</span>
                                  </div>
                                  <pre className="bg-gray-900 text-green-400 p-4 rounded-b-lg text-sm overflow-x-auto border border-gray-700 font-mono">
                                    <code>{codeContent}</code>
                                  </pre>
                                </div>
                              );
                            } else {
                              // Enhanced text formatting with multiple markdown features
                              return (
                                <div key={index} className="prose prose-sm max-w-none">
                                  {part.split('\n').map((line, lineIndex) => {
                                    // Handle headers
                                    if (line.startsWith('## ')) {
                                      return (
                                        <h3 key={lineIndex} className="text-lg font-bold text-gray-800 mt-6 mb-3 border-b border-gray-200 pb-2">
                                          {line.substring(3)}
                                        </h3>
                                      );
                                    }
                                    if (line.startsWith('### ')) {
                                      return (
                                        <h4 key={lineIndex} className="text-base font-semibold text-gray-700 mt-4 mb-2">
                                          {line.substring(4)}
                                        </h4>
                                      );
                                    }
                                    
                                    // Handle tables
                                    if (line.includes('|') && line.split('|').length > 2) {
                                      const cells = line.split('|').map(cell => cell.trim()).filter(cell => cell);
                                      const nextLine = part.split('\n')[lineIndex + 1];
                                      const isHeaderRow = nextLine && nextLine.includes('---');
                                      
                                      if (cells.length > 1 && !line.includes('---')) {
                                        return (
                                          <div key={lineIndex} className="flex border-b border-gray-300">
                                            {cells.map((cell, cellIndex) => (
                                              <div key={cellIndex} className={`flex-1 border-r border-gray-300 px-3 py-2 text-sm ${
                                                isHeaderRow ? 'bg-gray-100 font-semibold text-gray-800' : 'bg-white text-gray-700'
                                              }`}>
                                                {cell}
                                              </div>
                                            ))}
                                          </div>
                                        );
                                      }
                                    }
                                    
                                    // Handle bullet points
                                    if (line.trim().startsWith('•') || line.trim().startsWith('-')) {
                                      return (
                                        <div key={lineIndex} className="flex items-start ml-4 my-1">
                                          <span className="text-blue-500 mr-2 mt-1">•</span>
                                          <span className="flex-1">
                                            {line.trim().substring(1).trim().split('**').map((boldPart, boldIndex) => 
                                              boldIndex % 2 === 1 ? 
                                                <strong key={boldIndex} className="font-semibold text-gray-800">{boldPart}</strong> : 
                                                <span key={boldIndex}>{boldPart}</span>
                                            )}
                                          </span>
                                        </div>
                                      );
                                    }
                                    
                                    // Handle numbered lists
                                    const numberedMatch = line.match(/^(\d+\.)\s*(.*)/);
                                    if (numberedMatch) {
                                      return (
                                        <div key={lineIndex} className="flex items-start ml-4 my-1">
                                          <span className="text-blue-600 font-semibold mr-2 mt-1">{numberedMatch[1]}</span>
                                          <span className="flex-1">
                                            {numberedMatch[2].split('**').map((boldPart, boldIndex) => 
                                              boldIndex % 2 === 1 ? 
                                                <strong key={boldIndex} className="font-semibold text-gray-800">{boldPart}</strong> : 
                                                <span key={boldIndex}>{boldPart}</span>
                                            )}
                                          </span>
                                        </div>
                                      );
                                    }
                                    
                                    // Handle inline code
                                    const processInlineCode = (text) => {
                                      return text.split('`').map((part, index) => 
                                        index % 2 === 1 ? 
                                          <code key={index} className="bg-gray-100 text-red-600 px-1 py-0.5 rounded text-sm font-mono">{part}</code> : 
                                          <span key={index}>{part}</span>
                                      );
                                    };
                                    
                                    // Regular text with bold formatting
                                    if (line.trim()) {
                                      return (
                                        <p key={lineIndex} className="my-2 text-gray-700 leading-relaxed">
                                          {line.split('**').map((boldPart, boldIndex) => 
                                            boldIndex % 2 === 1 ? 
                                              <strong key={boldIndex} className="font-semibold text-gray-800">{boldPart}</strong> : 
                                              <span key={boldIndex}>{processInlineCode(boldPart)}</span>
                                          )}
                                        </p>
                                      );
                                    }
                                    
                                    // Empty line for spacing
                                    return <div key={lineIndex} className="h-2"></div>;
                                  })}
                                </div>
                              );
                            }
                          })}
                        </div>
                        
                        {/* Message Actions */}
                        {message.sender === 'ai' && (
                          <div className="flex items-center space-x-2 mt-3 pt-3 border-t border-gray-100">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyMessage(message.text)}
                              className="text-gray-500 hover:text-gray-700 h-8 px-2"
                            >
                              <Copy className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-gray-500 hover:text-gray-700 h-8 px-2"
                            >
                              <ThumbsUp className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-gray-500 hover:text-gray-700 h-8 px-2"
                            >
                              <ThumbsDown className="w-3 h-3" />
                            </Button>
                            <div className="flex items-center gap-2 ml-auto">
                              {message.source && (
                                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                                  message.source === 'online-ai' ? 'bg-green-100 text-green-700' :
                                  message.source === 'local-llm' ? 'bg-blue-100 text-blue-700' :
                                  'bg-gray-100 text-gray-600'
                                }`}>
                                  {message.source === 'online-ai' ? '🌐 Online' :
                                   message.source === 'local-llm' ? '💻 Local' :
                                   '📝 Fallback'}
                                </span>
                              )}
                              <span className="text-xs text-gray-400">
                                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        )}
                        
                        {message.sender === 'user' && (
                          <div className="text-xs text-blue-100 mt-2 text-right">
                            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Quick Prompts */}
        {messages.length <= 1 && (
          <div className="max-w-4xl mx-auto p-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              {quickPrompts.map((prompt, index) => (
                <Card
                  key={index}
                  className="p-4 cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-105"
                  onClick={() => setInput(prompt.text)}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 ${prompt.color} rounded-lg flex items-center justify-center`}>
                      <prompt.icon className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">{prompt.text}</span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="bg-white border-t border-gray-200 p-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex space-x-3">
              <div className="flex-1 relative">
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me anything about your studies..."
                  disabled={loading}
                  className="pr-12 h-12 text-base border-gray-300 focus:border-blue-500 focus:ring-blue-500 rounded-xl"
                />
                <Button
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  className="absolute right-2 top-2 h-8 w-8 p-0 bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="text-xs text-gray-500 mt-2 text-center">
              Press Enter to send • Shift+Enter for new line
            </div>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
};

export default AIAssistant;