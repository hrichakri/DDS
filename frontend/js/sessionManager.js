// Session Management & Auto-Logout System
class SessionManager {
  constructor() {
    this.token = localStorage.getItem('token');
    this.checkInterval = null;
    this.isChecking = false;
    
    if (this.token) {
      this.startSessionMonitoring();
    }
  }

  // Start monitoring session health
  startSessionMonitoring() {
    // Check session every 30 seconds
    this.checkInterval = setInterval(() => {
      this.checkSessionHealth();
    }, 30000);
    
    console.log('🛡️ Session monitoring started');
  }

  // Stop monitoring
  stopSessionMonitoring() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  // Check if session is still valid
  async checkSessionHealth() {
    if (this.isChecking || !this.token) return;
    
    this.isChecking = true;
    
    try {
      const response = await fetch('/api/security/health', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.status === 401) {
        const data = await response.json();
        this.handleSessionRevoked(data.code);
        return;
      }

      if (!response.ok) {
        console.warn('Session health check failed:', response.status);
      }

    } catch (error) {
      console.error('Session health check error:', error);
    } finally {
      this.isChecking = false;
    }
  }

  // Handle session revocation
  handleSessionRevoked(code) {
    console.log('🚨 Session revoked:', code);
    
    // Show appropriate message
    let message = 'Your session has expired. Please login again.';
    if (code === 'SESSION_REVOKED') {
      message = '🚨 Your session was revoked for security reasons. Please login again.';
    }
    
    // Clear local data
    this.clearSession();
    
    // Show alert
    alert(message);
    
    // Redirect to login
    this.redirectToLogin();
  }

  // PANIC button - revoke all sessions
  async panicLogout() {
    if (!this.token) {
      alert('No active session to revoke');
      return;
    }

    try {
      // Show confirmation
      const confirmed = confirm('🚨 EMERGENCY LOGOUT\n\nThis will logout from ALL devices and browsers.\n\nContinue?');
      if (!confirmed) return;

      const response = await fetch('/api/security/panic', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (data.success) {
        // Play alert sound
        this.playAlertSound();
        
        // Show success message
        alert(`🛡️ EMERGENCY LOGOUT COMPLETED\n\n${data.revokedSessions} sessions revoked\nAll devices logged out\nAccount secured`);
        
        // Clear and redirect
        this.clearSession();
        this.redirectToLogin();
      } else {
        alert('❌ Emergency logout failed: ' + data.message);
      }

    } catch (error) {
      console.error('Panic logout error:', error);
      alert('❌ Emergency logout failed. Please try again.');
    }
  }

  // Get active sessions
  async getActiveSessions() {
    if (!this.token) return [];

    try {
      const response = await fetch('/api/security/sessions', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        return data.sessions || [];
      }

    } catch (error) {
      console.error('Get sessions error:', error);
    }

    return [];
  }

  // Revoke specific session
  async revokeSession(sessionId) {
    if (!this.token) return false;

    try {
      const response = await fetch(`/api/security/sessions/${sessionId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      return data.success;

    } catch (error) {
      console.error('Revoke session error:', error);
      return false;
    }
  }

  // Enhanced API request with auto-logout
  async apiRequest(url, options = {}) {
    if (!this.token) {
      this.redirectToLogin();
      return null;
    }

    // Add auth header
    options.headers = {
      ...options.headers,
      'Authorization': `Bearer ${this.token}`,
      'Content-Type': 'application/json'
    };

    try {
      const response = await fetch(url, options);

      // Check for session revocation
      if (response.status === 401) {
        const data = await response.json();
        this.handleSessionRevoked(data.code);
        return null;
      }

      return response;

    } catch (error) {
      console.error('API request error:', error);
      return null;
    }
  }

  // Set token and start monitoring
  setToken(token) {
    this.token = token;
    localStorage.setItem('token', token);
    this.startSessionMonitoring();
  }

  // Clear session data
  clearSession() {
    this.token = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.clear();
    this.stopSessionMonitoring();
  }

  // Redirect to login page
  redirectToLogin() {
    // Clear any existing intervals
    this.stopSessionMonitoring();
    
    // Redirect based on current page
    if (window.location.pathname !== '/frontend/index.html' && 
        window.location.pathname !== '/') {
      window.location.href = '/frontend/index.html';
    } else {
      // If already on login page, just reload
      window.location.reload();
    }
  }

  // Play alert sound
  playAlertSound() {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      for (let i = 0; i < 6; i++) {
        setTimeout(() => {
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          
          oscillator.start();
          oscillator.stop(audioContext.currentTime + 0.2);
        }, i * 300);
      }
    } catch (error) {
      console.error('Audio error:', error);
    }
  }

  // Check if user is logged in
  isLoggedIn() {
    return !!this.token;
  }

  // Get current token
  getToken() {
    return this.token;
  }
}

// Initialize global session manager
window.SessionManager = new SessionManager();

// Auto-logout on page load if session invalid
document.addEventListener('DOMContentLoaded', () => {
  if (SessionManager.isLoggedIn()) {
    SessionManager.checkSessionHealth();
  }
});

// Handle page visibility change (check session when page becomes visible)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && SessionManager.isLoggedIn()) {
    SessionManager.checkSessionHealth();
  }
});

// Utility functions for easy use
window.panicLogout = () => SessionManager.panicLogout();
window.getActiveSessions = () => SessionManager.getActiveSessions();
window.revokeSession = (sessionId) => SessionManager.revokeSession(sessionId);
window.apiRequest = (url, options) => SessionManager.apiRequest(url, options);

console.log('🛡️ Session Manager initialized');
console.log('🚨 PANIC button available: panicLogout()');
console.log('📱 Session monitoring active');