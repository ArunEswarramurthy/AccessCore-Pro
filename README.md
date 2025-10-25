# AccessCore Pro

**Smart Learning & Assessment Platform**

AccessCore Pro is a comprehensive learning and assessment platform designed for educational institutions. It provides advanced features for creating, managing, and conducting online tests with support for both MCQ and coding assessments.

## 🚀 Features

### 🤖 AI Practice Generator
- **Scenario-Based Questions**: Generate realistic coding challenges with real-world contexts
- **Smart Hints System**: 5 categorized hints per problem (Approach, Algorithm, Implementation, Edge Cases, Optimization)
- **Comprehensive Test Cases**: Up to 5 test cases per coding question
- **Multiple Examples**: 2-3 concrete examples per problem for clarity
- **AI-Powered Content**: Intelligent question generation with detailed explanations

### 💻 Modern Coding Platform
- **Full-Screen Coding Environment**: Professional IDE-like interface
- **Multi-Language Support**: Java, Python, C++, C, JavaScript
- **Real-Time Code Execution**: Dry run and test execution capabilities
- **AI Code Assistant**: Explain, debug, optimize, and complete code features
- **Advanced Test Results**: Detailed test case analysis and feedback

### 📊 Assessment Management
- **MCQ Tests**: Traditional multiple-choice questions with instant feedback
- **Section-Based Testing**: Individual timers and automatic progression
- **Real-Time Monitoring**: Live activity tracking and performance analytics
- **Comprehensive Reports**: Detailed performance analysis and PDF generation

### 🎯 Student Features
- **Interactive Dashboard**: Clean, modern interface with progress tracking
- **Practice Sessions**: Self-paced learning with immediate feedback
- **Performance Analytics**: Detailed insights into strengths and weaknesses
- **Gamification**: Achievement system and leaderboards

### 👨‍💼 Admin Features
- **Test Creation**: Easy-to-use test builder with multiple question types
- **Student Management**: Comprehensive user management system
- **Analytics Dashboard**: Real-time performance monitoring
- **Report Generation**: Automated report creation and distribution

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js
- **MySQL** database with Sequelize ORM
- **AI Integration** with OpenRouter API
- **Real-time Features** with WebSocket support

### Frontend
- **React** with TypeScript
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **React Router** for navigation
- **Hot Toast** for notifications

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL Server (v8.0 or higher)
- Git

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/ArunEswarramurthy/AccessCore-Pro.git
cd AccessCore-Pro
```

### 2. Database Setup
```sql
CREATE DATABASE test_platform;
```

### 3. Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 4. Environment Configuration
Create a `.env` file in the backend directory:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=test_platform
PORT=5000
OPENAI_API_KEY=your_openai_api_key
```

### 5. Start the Application
```bash
# Option 1: Complete setup and start
setup-complete.bat

# Option 2: Manual start
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

### 6. Access the Application
- **Frontend**: http://localhost:8080
- **Backend API**: http://localhost:5000

## 📁 Project Structure

```
AccessCore-Pro/
├── backend/                 # Node.js backend
│   ├── controllers/        # API controllers
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   └── utils/             # Utility functions
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── utils/         # Utility functions
│   │   └── styles/        # CSS styles
│   └── public/            # Static assets
└── docs/                  # Documentation
```

## 🎯 Key Features in Detail

### AI Practice Generator
- **Scenario-Based Learning**: Real-world problem contexts (e-commerce, banking, social media)
- **Intelligent Question Generation**: AI creates relevant coding challenges
- **Comprehensive Feedback**: Detailed explanations and solution approaches
- **Progressive Difficulty**: Adaptive difficulty based on performance

### Modern Coding Platform
- **Professional Environment**: Full-screen coding interface with syntax highlighting
- **Multi-Language Support**: Support for popular programming languages
- **Real-Time Execution**: Instant code testing and feedback
- **AI Assistant Integration**: Smart code analysis and suggestions

### Assessment System
- **Flexible Test Creation**: Support for various question types and formats
- **Secure Testing Environment**: Fullscreen mode with anti-cheating measures
- **Automated Grading**: Instant results with detailed feedback
- **Performance Analytics**: Comprehensive reporting and analytics

## 🔧 Configuration

### Database Configuration
Update the database credentials in `backend/.env`:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=test_platform
```

### AI Integration
Add your OpenAI API key to enable AI features:
```env
OPENAI_API_KEY=your_openai_api_key
```

## 📖 Documentation

- [Setup Guide](docs/SETUP.md)
- [API Documentation](docs/API.md)
- [User Manual](docs/USER_GUIDE.md)
- [Admin Guide](docs/ADMIN_GUIDE.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Contact: [your-email@example.com]

## 🙏 Acknowledgments

- OpenAI for AI integration capabilities
- React and Node.js communities
- All contributors and testers

---

**AccessCore Pro** - Empowering Education Through Technology 🚀