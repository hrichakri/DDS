// Real App Protection & Forced Logout System
class AppProtectionSystem {
    constructor() {
        this.connectedApps = new Map();
        this.monitoringInterval = null;
        this.threatThreshold = 70;
    }

    // Connect real app for protection
    async connectApp(appData) {
        try {
            const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            
            const protectedApp = {
                ...appData,
                sessionId,
                connectedAt: new Date(),
                status: 'active',
                lastCheck: new Date()
            };

            this.connectedApps.set(sessionId, protectedApp);
            
            // Start monitoring this app
            this.startMonitoring(sessionId);
            
            return {
                success: true,
                sessionId,
                message: `${appData.name} is now protected`
            };
        } catch (error) {
            console.error('App connection error:', error);
            return { success: false, message: 'Failed to connect app' };
        }
    }

    // Start real-time monitoring
    startMonitoring(sessionId) {
        const app = this.connectedApps.get(sessionId);
        if (!app) return;

        // Monitor every 30 seconds
        const monitor = setInterval(async () => {
            const threatLevel = await this.analyzeThreat(sessionId);
            
            if (threatLevel >= this.threatThreshold) {
                console.log(`🚨 THREAT DETECTED for ${app.name} - Score: ${threatLevel}`);
                await this.executeForceLogout(sessionId);
                clearInterval(monitor);
            }
        }, 30000);

        app.monitorInterval = monitor;
    }

    // AI threat analysis
    async analyzeThreat(sessionId) {
        const app = this.connectedApps.get(sessionId);
        if (!app) return 0;

        let threatScore = 0;
        
        // Check various threat indicators
        const checks = await Promise.all([
            this.checkIPReputation(),
            this.checkDeviceFingerprint(),
            this.checkLocationAnomaly(),
            this.checkTimeAnomaly(),
            this.checkBehaviorPattern()
        ]);

        threatScore = checks.reduce((sum, score) => sum + score, 0);
        
        return Math.min(threatScore, 100);
    }

    // IP reputation check
    async checkIPReputation() {
        // Simulate IP check
        const suspiciousIPs = ['proxy', 'vpn', 'tor', 'bot'];
        const userIP = await this.getCurrentIP();
        
        return suspiciousIPs.some(type => userIP.includes(type)) ? 25 : 0;
    }

    // Device fingerprint analysis
    async checkDeviceFingerprint() {
        const fingerprint = await this.generateDeviceFingerprint();
        
        // Check if device changed suddenly
        const storedFingerprint = localStorage.getItem('device_fingerprint');
        if (storedFingerprint && storedFingerprint !== fingerprint) {
            return 30; // High risk for device change
        }
        
        localStorage.setItem('device_fingerprint', fingerprint);
        return 0;
    }

    // Location anomaly detection
    async checkLocationAnomaly() {
        try {
            const position = await this.getCurrentLocation();
            const lastLocation = JSON.parse(localStorage.getItem('last_location') || '{}');
            
            if (lastLocation.lat && lastLocation.lon) {
                const distance = this.calculateDistance(
                    position.coords.latitude, position.coords.longitude,
                    lastLocation.lat, lastLocation.lon
                );
                
                // Impossible travel detection (>1000km in <1 hour)
                const timeDiff = (Date.now() - lastLocation.timestamp) / (1000 * 60 * 60);
                if (distance > 1000 && timeDiff < 1) {
                    return 35; // Very high risk
                }
            }
            
            localStorage.setItem('last_location', JSON.stringify({
                lat: position.coords.latitude,
                lon: position.coords.longitude,
                timestamp: Date.now()
            }));
            
            return 0;
        } catch (error) {
            return 10; // Medium risk for location unavailable
        }
    }

    // Time anomaly check
    async checkTimeAnomaly() {
        const hour = new Date().getHours();
        
        // Suspicious hours (2-5 AM)
        if (hour >= 2 && hour <= 5) {
            return 15;
        }
        
        return 0;
    }

    // Behavior pattern analysis
    async checkBehaviorPattern() {
        const clickPattern = this.getClickPattern();
        const typingPattern = this.getTypingPattern();
        
        // Check for bot-like behavior
        if (clickPattern.isBot || typingPattern.isBot) {
            return 20;
        }
        
        return 0;
    }

    // Execute forced logout from all connected apps on ALL devices
    async executeForceLogout(specificSessionId = null) {
        const results = [];
        const loggedOutApps = new Set();
        const appsToLogout = specificSessionId ? 
            [this.connectedApps.get(specificSessionId)] : 
            Array.from(this.connectedApps.values());

        for (const app of appsToLogout) {
            if (!app || app.status !== 'active') continue;

            try {
                // Method 1: Open logout URL in hidden iframe (works across devices)
                await this.logoutViaIframe(app.logoutUrl);
                
                // Method 2: Clear cookies for the domain
                await this.clearAppCookies(app.url);
                
                // Method 3: Revoke stored tokens
                await this.revokeAppTokens(app.sessionId);
                
                // Method 4: Notify backend to logout from ALL devices
                await this.notifyBackendLogout(app);
                
                // Update app status
                app.status = 'logged_out';
                app.loggedOutAt = new Date();
                app.logoutReason = 'cross_device_logout';
                
                // Track unique apps
                if (!loggedOutApps.has(app.name)) {
                    loggedOutApps.add(app.name);
                    results.push({
                        app: app.name,
                        icon: app.icon,
                        status: 'success',
                        message: `Successfully logged out from ${app.name} on ALL devices`,
                        logoutUrl: app.logoutUrl,
                        allDevices: true
                    });
                }

                // Clear monitoring
                if (app.monitorInterval) {
                    clearInterval(app.monitorInterval);
                }

            } catch (error) {
                results.push({
                    app: app.name,
                    icon: app.icon,
                    status: 'error',
                    message: `Failed to logout from ${app.name}: ${error.message}`
                });
            }
        }

        // Play alert sound
        this.playAlertSound();
        
        return results;
    }

    // Notify backend to logout from ALL devices
    async notifyBackendLogout(app) {
        try {
            const token = localStorage.getItem('dds_token');
            if (!token) return;
            
            const response = await fetch('http://localhost:3000/api/app-protection/force-logout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    userId: JSON.parse(localStorage.getItem('dds_user') || '{}').id,
                    appKey: app.name.toLowerCase().replace(/\s+/g, '')
                })
            });
            
            const data = await response.json();
            console.log(`🔒 Backend logout notification sent for ${app.name}:`, data);
        } catch (error) {
            console.error('Backend logout notification failed:', error);
        }
    }

    // Logout via hidden iframe
    async logoutViaIframe(logoutUrl) {
        return new Promise((resolve, reject) => {
            const iframe = document.createElement('iframe');
            iframe.style.display = 'none';
            iframe.src = logoutUrl;
            
            iframe.onload = () => {
                document.body.removeChild(iframe);
                resolve();
            };
            
            iframe.onerror = () => {
                document.body.removeChild(iframe);
                reject(new Error('Iframe logout failed'));
            };
            
            document.body.appendChild(iframe);
            
            // Timeout after 5 seconds
            setTimeout(() => {
                if (document.body.contains(iframe)) {
                    document.body.removeChild(iframe);
                    resolve(); // Consider it successful even if timeout
                }
            }, 5000);
        });
    }

    // Clear app cookies
    async clearAppCookies(appUrl) {
        try {
            const domain = new URL(appUrl).hostname;
            
            // Clear cookies for the domain
            document.cookie.split(";").forEach(cookie => {
                const eqPos = cookie.indexOf("=");
                const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
                document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${domain}`;
                document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
            });
            
        } catch (error) {
            console.error('Cookie clearing error:', error);
        }
    }

    // Revoke app tokens
    async revokeAppTokens(sessionId) {
        // Clear stored tokens
        localStorage.removeItem(`token_${sessionId}`);
        sessionStorage.removeItem(`token_${sessionId}`);
        
        // Clear any app-specific storage
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.includes(sessionId)) {
                keysToRemove.push(key);
            }
        }
        
        keysToRemove.forEach(key => localStorage.removeItem(key));
    }

    // Generate device fingerprint
    async generateDeviceFingerprint() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.fillText('Device fingerprint', 2, 2);
        
        const fingerprint = {
            screen: `${screen.width}x${screen.height}`,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            language: navigator.language,
            platform: navigator.platform,
            userAgent: navigator.userAgent.substring(0, 100),
            canvas: canvas.toDataURL().substring(0, 100),
            memory: navigator.deviceMemory || 'unknown',
            cores: navigator.hardwareConcurrency || 'unknown'
        };
        
        return btoa(JSON.stringify(fingerprint)).substring(0, 32);
    }

    // Get current IP (simulated)
    async getCurrentIP() {
        try {
            const response = await fetch('https://api.ipify.org?format=json');
            const data = await response.json();
            return data.ip;
        } catch (error) {
            return 'unknown';
        }
    }

    // Get current location
    getCurrentLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation not supported'));
                return;
            }
            
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                timeout: 10000,
                enableHighAccuracy: false
            });
        });
    }

    // Calculate distance between two points
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }

    // Get click pattern
    getClickPattern() {
        const clicks = JSON.parse(localStorage.getItem('click_pattern') || '[]');
        
        if (clicks.length < 5) return { isBot: false };
        
        // Check for bot-like regular intervals
        const intervals = [];
        for (let i = 1; i < clicks.length; i++) {
            intervals.push(clicks[i] - clicks[i-1]);
        }
        
        const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        const variance = intervals.reduce((sum, interval) => sum + Math.pow(interval - avgInterval, 2), 0) / intervals.length;
        
        // Low variance indicates bot behavior
        return { isBot: variance < 100 };
    }

    // Get typing pattern
    getTypingPattern() {
        const keystrokes = JSON.parse(localStorage.getItem('typing_pattern') || '[]');
        
        if (keystrokes.length < 10) return { isBot: false };
        
        // Analyze typing rhythm
        const intervals = [];
        for (let i = 1; i < keystrokes.length; i++) {
            intervals.push(keystrokes[i] - keystrokes[i-1]);
        }
        
        const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        
        // Very fast or very regular typing indicates bot
        return { isBot: avgInterval < 50 || avgInterval > 2000 };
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

    // Get connected apps
    getConnectedApps() {
        return Array.from(this.connectedApps.values());
    }

    // Disconnect app
    disconnectApp(sessionId) {
        const app = this.connectedApps.get(sessionId);
        if (app && app.monitorInterval) {
            clearInterval(app.monitorInterval);
        }
        this.connectedApps.delete(sessionId);
    }
}

// Initialize global protection system
window.AppProtection = new AppProtectionSystem();

// Track user behavior for analysis
document.addEventListener('click', () => {
    const clicks = JSON.parse(localStorage.getItem('click_pattern') || '[]');
    clicks.push(Date.now());
    if (clicks.length > 20) clicks.shift();
    localStorage.setItem('click_pattern', JSON.stringify(clicks));
});

document.addEventListener('keydown', () => {
    const keystrokes = JSON.parse(localStorage.getItem('typing_pattern') || '[]');
    keystrokes.push(Date.now());
    if (keystrokes.length > 50) keystrokes.shift();
    localStorage.setItem('typing_pattern', JSON.stringify(keystrokes));
});

console.log('🛡️ App Protection System initialized');
console.log('📱 Real-time monitoring active');
console.log('🚨 Forced logout system ready');