const API_BASE_URL = 'http://localhost:5000/api';

const API = {
    AUTH: {
        REQUEST_OTP: `${API_BASE_URL}/auth/request-otp`,
        VERIFY_OTP: `${API_BASE_URL}/auth/verify-otp`,
        REQUEST_SIGNUP_OTP: `${API_BASE_URL}/auth/request-signup-otp`,
        VERIFY_SIGNUP_OTP: `${API_BASE_URL}/auth/verify-signup-otp`,
        LOGIN: `${API_BASE_URL}/auth/login`,
        REGISTER: `${API_BASE_URL}/auth/register`,
        LOGOUT: `${API_BASE_URL}/auth/logout`
    },
    USER: {
        PROFILE: `${API_BASE_URL}/user/profile`,
        PROTECTED_APPS: `${API_BASE_URL}/user/protected-apps`,
        LANGUAGE: `${API_BASE_URL}/user/language`,
        SESSIONS: `${API_BASE_URL}/user/sessions`,
        ACTIVITY: `${API_BASE_URL}/user/activity`,
        FRAUD_ALERTS: `${API_BASE_URL}/user/fraud-alerts`,
        DASHBOARD_STATS: `${API_BASE_URL}/user/dashboard-stats`
    },
    EMERGENCY: {
        SECURE_ACCOUNT: `${API_BASE_URL}/emergency/secure-account`,
        UNFREEZE: `${API_BASE_URL}/emergency/unfreeze`,
        IGNORE_ALERT: `${API_BASE_URL}/emergency/ignore-alert`
    },
    CHATBOT: {
        CHAT: `${API_BASE_URL}/chatbot/chat`
    }
};

const AVAILABLE_APPS = [
    { id: 'gmail', name: 'Gmail', icon: '📧' },
    { id: 'facebook', name: 'Facebook', icon: '📘' },
    { id: 'instagram', name: 'Instagram', icon: '📷' },
    { id: 'whatsapp', name: 'WhatsApp', icon: '💬' },
    { id: 'banking', name: 'Banking Apps', icon: '🏦' },
    { id: 'upi', name: 'UPI Apps', icon: '💳' },
    { id: 'twitter', name: 'Twitter', icon: '🐦' },
    { id: 'telegram', name: 'Telegram', icon: '✈️' },
    { id: 'paytm', name: 'Paytm', icon: '💰' },
    { id: 'drive', name: 'Google Drive', icon: '☁️' },
    { id: 'linkedin', name: 'LinkedIn', icon: '💼' },
    { id: 'amazon', name: 'Amazon', icon: '🛒' }
];

const LANGUAGES = [
    { code: 'en', name: 'English', native: 'English' },
    { code: 'hi', name: 'Hindi', native: 'हिंदी' },
    { code: 'bn', name: 'Bengali', native: 'বাংলা' },
    { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
    { code: 'te', name: 'Telugu', native: 'తెలుగు' },
    { code: 'mr', name: 'Marathi', native: 'मराठी' },
    { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી' },
    { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
    { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
    { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ' }
];

const TRANSLATIONS = {
    en: {
        dashboard: 'Dashboard',
        protectedApps: 'Protected Apps',
        activity: 'Activity',
        sessions: 'Sessions',
        settings: 'Settings',
        logout: 'Logout',
        securityScore: 'Security Score',
        fraudAlerts: 'Fraud Alerts',
        activeDevices: 'Active Devices',
        emergencyLogout: 'Emergency Logout',
        recentActivity: 'Recent Activity'
    },
    hi: {
        dashboard: 'डैशबोर्ड',
        protectedApps: 'सुरक्षित ऐप्स',
        activity: 'गतिविधि',
        sessions: 'सत्र',
        settings: 'सेटिंग्स',
        logout: 'लॉगआउट',
        securityScore: 'सुरक्षा स्कोर',
        fraudAlerts: 'धोखाधड़ी अलर्ट',
        activeDevices: 'सक्रिय डिवाइस',
        emergencyLogout: 'आपातकालीन लॉगआउट',
        recentActivity: 'हाल की गतिविधि'
    }
};

function getDeviceInfo() {
    return {
        device: navigator.userAgent,
        location: 'Unknown',
        ip: '0.0.0.0'
    };
}

function getAuthToken() {
    return localStorage.getItem('dds_token');
}

function setAuthToken(token) {
    localStorage.setItem('dds_token', token);
}

function clearAuthToken() {
    localStorage.removeItem('dds_token');
}

function isAuthenticated() {
    return !!getAuthToken();
}

// Universal logout function - logs out from ALL devices
async function logout() {
    const confirmed = confirm('Are you sure you want to logout from ALL devices?');
    if (!confirmed) return;
    
    const token = getAuthToken();
    
    if (token) {
        try {
            // Call backend logout API to invalidate all sessions
            const response = await fetch(API.AUTH.LOGOUT, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            const data = await response.json();
            
            if (data.success) {
                console.log(`✅ Logged out from ${data.sessionsTerminated || 0} sessions`);
            }
        } catch (error) {
            console.error('Logout API error:', error);
        }
    }
    
    // Clear all local data
    localStorage.clear();
    sessionStorage.clear();
    
    // Redirect to home
    window.location.href = 'index.html';
}
