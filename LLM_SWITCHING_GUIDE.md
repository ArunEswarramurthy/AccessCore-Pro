# LLM Switching Guide - AI Assistant

## 🎯 **How It Works**

The AI Assistant now supports switching between **Online AI** and **Local LLM** modes directly from the interface.

## 🔧 **Frontend Implementation**

### **Toggle Buttons in Header**
- **Online Button**: Green with WiFi icon 🌐
- **Local Button**: Blue with WiFi-off icon 💻
- **Mode Indicator**: Shows current mode with colored badge

### **Visual Indicators**
- **Header Badge**: Shows "Online AI" (green) or "Local LLM" (blue)
- **Message Tags**: Each AI response shows source (🌐 Online, 💻 Local, 📝 Fallback)
- **Real-time Switching**: No page refresh needed

## 🔄 **Backend Processing**

### **Online Mode (Default)**
```javascript
// Uses OpenRouter.ai with GPT-4o-mini
llmMode: 'online' → OpenRouter API → ChatGPT-quality responses
```

### **Offline Mode**
```javascript
// Uses local Ollama installation
llmMode: 'offline' → Ollama (localhost:11434) → Local LLM responses
```

### **Fallback System**
- **Online fails**: Enhanced pre-written responses
- **Local fails**: Enhanced responses + setup instructions

## 🧪 **Testing the Functionality**

### **1. Run Test Script**
```bash
test-llm-switching.bat
```

### **2. Manual Testing**
1. Go to `http://localhost:8080/student/ai-assistant`
2. Look for toggle buttons in header
3. Switch between Online/Local modes
4. Ask a question and check response source tag

### **3. Expected Results**

#### **Online Mode** ✅
- Green "Online" button active
- Responses tagged with "🌐 Online"
- High-quality ChatGPT-level responses
- Requires internet connection

#### **Local Mode** 💻
- Blue "Local" button active
- Responses tagged with "💻 Local" (if Ollama running)
- Responses tagged with "📝 Fallback" (if Ollama not available)
- Works offline after setup

## 🛠️ **Setup Local LLM (Optional)**

### **Install Ollama**
1. Download from https://ollama.ai/
2. Install and start service
3. Pull a model: `ollama pull llama2`
4. Verify: `ollama list`

### **Configure Model**
Edit `backend/controllers/studentChatController.js`:
```javascript
const LOCAL_MODEL = 'llama2'; // or 'codellama', 'mistral', etc.
```

## 📊 **Response Sources**

| Mode | Source Tag | Description |
|------|------------|-------------|
| Online | 🌐 Online | OpenRouter.ai GPT-4o-mini |
| Local | 💻 Local | Ollama local model |
| Fallback | 📝 Fallback | Pre-written responses |

## 🔍 **Troubleshooting**

### **Toggle Not Visible**
- Check if frontend changes were applied
- Refresh browser cache (Ctrl+F5)
- Verify React component updated

### **Online Mode Not Working**
- Check internet connection
- Verify API key in backend
- Check browser console for errors

### **Local Mode Shows Fallback**
- Install Ollama: https://ollama.ai/
- Start Ollama service: `ollama serve`
- Pull model: `ollama pull llama2`
- Check Ollama is running on port 11434

### **No Response Source Tags**
- Check backend controller updated
- Verify API response includes source field
- Restart backend server

## 🎯 **Benefits**

### **Online Mode**
- ✅ ChatGPT-quality responses
- ✅ Latest AI capabilities
- ✅ No local setup required
- ❌ Requires internet
- ❌ API usage costs

### **Local Mode**
- ✅ Complete privacy
- ✅ Works offline
- ✅ No API costs
- ❌ Requires setup
- ❌ Hardware dependent

## 🚀 **Usage Tips**

1. **Start with Online**: Best quality responses
2. **Switch to Local**: For privacy or offline use
3. **Check Source Tags**: Know which AI answered
4. **Test Both Modes**: Compare response quality
5. **Use Fallback**: When both fail, still get help

The LLM switching feature provides flexibility to choose between cloud-based AI and local processing based on your needs!