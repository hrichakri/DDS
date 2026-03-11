// AI Chatbot Functionality

let chatHistory = [];

// Toggle chatbot window
function toggleChatbot() {
    const chatbotWindow = document.getElementById('chatbotWindow');
    const chatbotToggle = document.getElementById('chatbotToggle');
    
    if (chatbotWindow.style.display === 'none' || !chatbotWindow.style.display) {
        chatbotWindow.style.display = 'flex';
        chatbotToggle.style.display = 'none';
    } else {
        chatbotWindow.style.display = 'none';
        chatbotToggle.style.display = 'flex';
    }
}

// Handle Enter key press
function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

// Send message
async function sendMessage() {
    const input = document.getElementById('chatbotInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add user message
    addMessage(message, 'user');
    input.value = '';
    
    // Show typing indicator
    showTypingIndicator();
    
    // Get AI response
    setTimeout(() => {
        const response = getAIResponse(message);
        hideTypingIndicator();
        addMessage(response, 'bot');
    }, 1000);
}

// Send quick reply
function sendQuickReply(message) {
    addMessage(message, 'user');
    showTypingIndicator();
    
    setTimeout(() => {
        const response = getAIResponse(message);
        hideTypingIndicator();
        addMessage(response, 'bot');
    }, 1000);
}

// Add message to chat
function addMessage(text, sender) {
    const messagesContainer = document.getElementById('chatbotMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chatbot-message ${sender}-message`;
    
    const avatar = sender === 'bot' ? '🤖' : '👤';
    
    messageDiv.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">
            <p>${text}</p>
        </div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    chatHistory.push({ sender, text, timestamp: Date.now() });
}

// Show typing indicator
function showTypingIndicator() {
    const messagesContainer = document.getElementById('chatbotMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chatbot-message bot-message';
    typingDiv.id = 'typingIndicator';
    
    typingDiv.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        </div>
    `;
    
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Hide typing indicator
function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// AI Response Logic
function getAIResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    // Dashboard help
    if (lowerMessage.includes('dashboard') || lowerMessage.includes('use')) {
        return `📊 **Dashboard Help:**\n\nYour dashboard shows:\n• Security Score - Your overall protection level\n• Fraud Alerts - Suspicious activity notifications\n• Active Devices - All logged-in devices\n• Activity Timeline - Recent account activities\n• Emergency Logout Button - One-click protection\n\nNavigate using the sidebar menu to access different sections!`;
    }
    
    // App management
    if (lowerMessage.includes('app') || lowerMessage.includes('manage')) {
        return `📱 **Managing Apps:**\n\n1. Go to "Protected Apps" section\n2. Select apps you want to protect:\n   • Gmail, Facebook, Instagram\n   • WhatsApp, Banking Apps\n   • UPI Apps (Paytm, PhonePe)\n   • And 12+ more apps\n3. Click "Save Protected Apps"\n\nYou can update your selection anytime!`;
    }
    
    // Security tips
    if (lowerMessage.includes('security') || lowerMessage.includes('tip') || lowerMessage.includes('safe')) {
        return `🔒 **Security Tips:**\n\n✓ Use strong, unique passwords\n✓ Enable two-factor authentication\n✓ Never share OTP with anyone\n✓ Check for suspicious login alerts\n✓ Use the emergency logout if you suspect fraud\n✓ Keep your contact info updated\n✓ Review active sessions regularly\n\nStay vigilant, stay secure!`;
    }
    
    // Attack alerts
    if (lowerMessage.includes('attack') || lowerMessage.includes('alert') || lowerMessage.includes('suspicious')) {
        return `⚠️ **Attack Alerts:**\n\nIf you receive an attack alert:\n\n1. **Review the details** - Check device, location, time\n2. **If it's you** - Click "Skip" to continue\n3. **If it's NOT you** - Click "Logout All Sessions" immediately\n\nOur AI detects:\n• New device logins\n• Unusual locations\n• Multiple failed attempts\n• Rapid login patterns\n\nYour security is our priority!`;
    }
    
    // Download report
    if (lowerMessage.includes('download') || lowerMessage.includes('report') || lowerMessage.includes('export')) {
        return `📥 **Download Reports:**\n\n1. Go to Activity section\n2. Click "Export" button\n3. Choose format (CSV/PDF)\n4. Download your activity report\n\nReports include:\n• Login history\n• Device information\n• Security events\n• App access logs`;
    }
    
    // Emergency logout
    if (lowerMessage.includes('emergency') || lowerMessage.includes('logout') || lowerMessage.includes('panic')) {
        return `🚨 **Emergency Logout:**\n\nThe big red PANIC button:\n\n1. Click the button on dashboard\n2. Confirm the action\n3. System will:\n   • Logout from ALL apps\n   • Freeze your account\n   • Send email + SMS alerts\n   • Play alarm for 60 seconds\n   • Terminate all sessions\n\nTo unfreeze: Click "Unfreeze Account" banner`;
    }
    
    // Registration
    if (lowerMessage.includes('register') || lowerMessage.includes('signup') || lowerMessage.includes('create account')) {
        return `📝 **Registration:**\n\n1. Click "Get Started Free"\n2. Fill in:\n   • Full Name\n   • Email\n   • Phone Number\n   • User ID\n   • Password\n3. Click "Create Account"\n4. Login with your credentials\n\nIt's quick and secure!`;
    }
    
    // Login
    if (lowerMessage.includes('login') || lowerMessage.includes('signin')) {
        return `🔐 **Login Process:**\n\n**Two-Step Authentication:**\n\n1. Enter email/phone\n2. Receive OTP (check console in dev mode)\n3. Enter OTP\n4. Enter User ID + Password\n5. Access your dashboard\n\nSecure and simple!`;
    }
    
    // Pricing
    if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('free')) {
        return `💰 **Pricing:**\n\nDDS is **100% FREE** for:\n• Individual users\n• All core features\n• Unlimited app protection\n• 24/7 monitoring\n• AI fraud detection\n\nNo hidden charges, no credit card required!`;
    }
    
    // Contact
    if (lowerMessage.includes('contact') || lowerMessage.includes('support') || lowerMessage.includes('help')) {
        return `📞 **Contact Support:**\n\n• Email: support@dds-security.com\n• Help Center: Visit help.html\n• Response Time: Within 24 hours\n\nFor urgent issues, use the emergency logout feature!`;
    }
    
    // Greeting
    if (lowerMessage.includes('hi') || lowerMessage.includes('hello') || lowerMessage.includes('hey')) {
        return `👋 Hello! I'm your DDS AI Assistant.\n\nI can help you with:\n• Dashboard navigation\n• App management\n• Security tips\n• Attack alerts\n• Account settings\n\nWhat would you like to know?`;
    }
    
    // Thank you
    if (lowerMessage.includes('thank') || lowerMessage.includes('thanks')) {
        return `You're welcome! 😊\n\nIf you have any other questions, feel free to ask. I'm here to help keep you secure!`;
    }
    
    // Default response
    return `I'm here to help! I can assist you with:\n\n📊 Dashboard usage\n📱 App management\n🔒 Security tips\n⚠️ Attack alerts\n📥 Downloading reports\n🚨 Emergency logout\n\nWhat would you like to know more about?`;
}

// Initialize chatbot on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('🤖 AI Chatbot initialized');
});
