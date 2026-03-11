const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const router = express.Router();

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

// In-memory chat history
const chatSessions = new Map();

// Chatbot endpoint
router.post('/chat', async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    
    if (!message) {
      return res.status(400).json({ success: false, message: 'Message required' });
    }

    const session = sessionId || `session_${Date.now()}`;
    if (!chatSessions.has(session)) {
      chatSessions.set(session, []);
    }

    const chatHistory = chatSessions.get(session);
    chatHistory.push({ role: 'user', content: message, timestamp: Date.now() });

    // Generate AI response
    let aiResponse;
    
    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== '') {
      // Use Gemini AI
      const context = `You are a helpful security assistant for DDS (DIGITAL DEFENSE SYSTEM System). 
Help users with: dashboard navigation, app management, security tips, attack alerts, emergency logout.
Be concise and friendly. Use emojis.`;
      
      const prompt = `${context}\n\nUser: ${message}\nAssistant:`;
      
      try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        aiResponse = response.text();
      } catch (error) {
        console.error('Gemini API error:', error);
        aiResponse = generateFallbackResponse(message);
      }
    } else {
      // Fallback to rule-based
      aiResponse = generateFallbackResponse(message);
    }

    chatHistory.push({ role: 'assistant', content: aiResponse, timestamp: Date.now() });

    if (chatHistory.length > 20) {
      chatHistory.splice(0, chatHistory.length - 20);
    }

    chatSessions.set(session, chatHistory);

    res.json({
      success: true,
      response: aiResponse,
      sessionId: session
    });

  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({ success: false, message: 'Chatbot error' });
  }
});

function generateFallbackResponse(message) {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('dashboard')) {
    return `📊 **Dashboard Help:**\n\nYour dashboard shows:\n• Security Score\n• Fraud Alerts\n• Active Devices\n• Activity Timeline\n• Emergency Logout Button`;
  }

  if (lowerMessage.includes('app')) {
    return `📱 **Managing Apps:**\n\n1. Go to "Protected Apps"\n2. Select apps to protect\n3. Click "Save"\n\nYou can update anytime!`;
  }

  if (lowerMessage.includes('security') || lowerMessage.includes('tip')) {
    return `🔒 **Security Tips:**\n\n✓ Use strong passwords\n✓ Enable 2FA\n✓ Never share OTP\n✓ Check login alerts\n✓ Use emergency logout if needed`;
  }

  if (lowerMessage.includes('emergency') || lowerMessage.includes('panic')) {
    return `🚨 **Emergency Logout:**\n\nClick PANIC button to:\n• Logout from ALL apps\n• Freeze account\n• Send alerts\n• Play alarm`;
  }

  if (lowerMessage.includes('hi') || lowerMessage.includes('hello')) {
    return `👋 Hello! I'm your DDS AI Assistant.\n\nI can help with:\n• Dashboard\n• Apps\n• Security\n• Alerts\n\nWhat do you need?`;
  }

  return `I can help you with:\n\n📊 Dashboard\n📱 Apps\n🔒 Security\n⚠️ Alerts\n🚨 Emergency\n\nWhat would you like to know?`;
}

// Cleanup old sessions
setInterval(() => {
  const now = Date.now();
  const oneHour = 60 * 60 * 1000;
  
  for (const [sessionId, history] of chatSessions.entries()) {
    const lastMessage = history[history.length - 1];
    if (lastMessage && now - lastMessage.timestamp > oneHour) {
      chatSessions.delete(sessionId);
    }
  }
}, 10 * 60 * 1000);

module.exports = router;
