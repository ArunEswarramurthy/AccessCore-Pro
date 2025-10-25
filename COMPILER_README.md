# 🚀 AccessCore Pro - Online Code Compiler

## Overview
A comprehensive online code compiler integrated into the AccessCore Pro platform, supporting multiple programming languages with AI-powered assistance.

## 🌟 Features

### Supported Languages
- ☕ **Java** - Full JDK support with compilation and execution
- 🐍 **Python** - Interactive Python interpreter with input handling
- ⚡ **C++** - GCC compiler with modern C++ standards
- 🔧 **C** - GCC compiler for C programming

### Core Functionality
- 📝 **Code Editor** - Syntax-aware text editor with language templates
- ▶️ **Code Execution** - Real-time code compilation and execution
- 📊 **Performance Metrics** - Execution time tracking and monitoring
- 💾 **Code Persistence** - Save and load code snippets with titles
- 📥 **Input/Output** - Interactive input handling and formatted output display

### 🤖 AI-Powered Assistant
- 🧠 **Code Explanation** - AI explains code functionality in simple terms
- 🐛 **Debug Assistance** - AI helps identify and fix code errors
- ⚡ **Code Optimization** - AI suggests performance improvements
- 📝 **Code Completion** - AI completes partial code implementations

### Modern UI/UX
- 🎨 **Responsive Design** - Works seamlessly on desktop and mobile
- 🌈 **Modern Interface** - Clean, colorful, and intuitive design
- 🔄 **Real-time Feedback** - Instant execution results and error messages
- 📱 **Fullscreen Mode** - Distraction-free coding environment

## 🛠️ Technical Architecture

### Backend API Endpoints
```
POST /api/compiler/execute     - Execute code
POST /api/compiler/ai-assist   - Get AI assistance
POST /api/compiler/save        - Save code snippet
GET  /api/compiler/saved/:id   - Get saved codes
GET  /api/compiler/templates/:lang - Get language templates
```

### Database Schema
- **user_codes** - Stores saved code snippets
- **code_executions** - Tracks execution history
- **ai_assistance_logs** - Logs AI interactions

### Security Features
- ⏱️ **Execution Timeout** - 10-second limit per execution
- 🔒 **Sandboxed Environment** - Isolated code execution
- 🧹 **Automatic Cleanup** - Temporary file management
- 🛡️ **Input Validation** - Secure code and input handling

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+)
- MySQL Database
- Java JDK (for Java compilation)
- GCC Compiler (for C/C++)
- Python (for Python execution)
- Gemini API Key (for AI features)

### Installation

1. **Setup Database**
   ```bash
   cd backend
   node setup-compiler.js
   ```

2. **Install Dependencies**
   ```bash
   # Backend
   cd backend
   npm install @google/generative-ai
   
   # Frontend
   cd frontend
   npm install
   ```

3. **Configure Environment**
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=test_platform1
   ```

4. **Start Servers**
   ```bash
   # Use the provided batch file
   start-compiler.bat
   
   # Or manually
   cd backend && npm run dev
   cd frontend && npm run dev
   ```

### Testing
```bash
cd backend
node test-compiler.js
```

## 📱 Usage Guide

### Accessing the Compiler
1. Login to AccessCore Pro
2. Navigate to **Student Portal**
3. Click **Code Compiler** in the sidebar
4. Start coding!

### Basic Workflow
1. **Select Language** - Choose from Java, Python, C++, or C
2. **Write Code** - Use the built-in editor with syntax highlighting
3. **Add Input** - Provide input data if your program requires it
4. **Execute** - Click "Run Code" to compile and execute
5. **View Results** - See output, errors, and execution time
6. **Save Code** - Save your work for later use

### AI Assistant Usage
1. **Explain Code** - Get detailed explanations of your code
2. **Debug Issues** - AI helps identify and fix errors
3. **Optimize Performance** - Get suggestions for improvements
4. **Complete Code** - AI helps finish incomplete implementations

## 🎯 Advanced Features

### Code Templates
Each language comes with starter templates:
- **Java**: Basic class with main method
- **Python**: Simple print statement
- **C++**: Include headers and main function
- **C**: Standard C program structure

### Saved Codes Management
- Save code with custom titles
- Browse saved codes by language
- Load previously saved code instantly
- Automatic timestamping

### Performance Monitoring
- Real-time execution time tracking
- Success/failure status indicators
- Error message display with context
- Output formatting and display

## 🔧 Configuration

### Compiler Settings
```javascript
const languageConfigs = {
  java: {
    extension: '.java',
    compileCmd: 'javac',
    runCmd: 'java',
    timeout: 10000
  },
  // ... other languages
};
```

### AI Configuration
```javascript
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
```

## 🚨 Troubleshooting

### Common Issues

1. **Compilation Errors**
   - Ensure compilers are installed (javac, gcc, python)
   - Check PATH environment variables
   - Verify file permissions

2. **Execution Timeouts**
   - Code execution limited to 10 seconds
   - Optimize infinite loops or heavy computations
   - Use efficient algorithms

3. **AI Assistant Not Working**
   - Verify GEMINI_API_KEY in environment
   - Check internet connectivity
   - Ensure API quota is available

4. **Database Connection Issues**
   - Verify MySQL server is running
   - Check database credentials in .env
   - Ensure database exists

### Performance Optimization
- Use connection pooling for database
- Implement caching for templates
- Optimize file cleanup processes
- Monitor memory usage

## 📊 Monitoring & Analytics

### Execution Metrics
- Track compilation success rates
- Monitor execution times by language
- Analyze error patterns
- User engagement statistics

### AI Usage Analytics
- Track AI assistance requests
- Monitor response quality
- Analyze user satisfaction
- Optimize AI prompts

## 🔮 Future Enhancements

### Planned Features
- 📚 **More Languages** - Support for JavaScript, Go, Rust
- 🎨 **Syntax Highlighting** - Advanced code editor with themes
- 👥 **Collaborative Coding** - Real-time code sharing
- 🏆 **Code Challenges** - Built-in programming challenges
- 📈 **Advanced Analytics** - Detailed performance insights
- 🔄 **Version Control** - Git integration for code management

### Integration Possibilities
- **Assessment Integration** - Use compiler in coding tests
- **Course Integration** - Embed in programming courses
- **Leaderboard Integration** - Coding challenge rankings
- **Report Integration** - Include coding metrics in reports

## 📞 Support

For technical support or feature requests:
- Check the troubleshooting section
- Review error logs in browser console
- Test with provided test script
- Contact development team

## 🎉 Success Metrics

The compiler is successfully integrated when:
- ✅ All four languages compile and execute correctly
- ✅ AI assistance provides helpful responses
- ✅ Code saving and loading works seamlessly
- ✅ UI is responsive and user-friendly
- ✅ Error handling works properly
- ✅ Performance metrics are accurate

---

**AccessCore Pro Code Compiler** - Empowering students with professional-grade development tools! 🚀