// Device Fingerprinting & Real-time Protection
class DeviceFingerprint {
    constructor() {
        this.fingerprint = null;
    }

    // Generate comprehensive device fingerprint
    async generate() {
        const components = {
            userAgent: navigator.userAgent,
            language: navigator.language,
            languages: navigator.languages,
            platform: navigator.platform,
            hardwareConcurrency: navigator.hardwareConcurrency,
            deviceMemory: navigator.deviceMemory,
            screenResolution: `${screen.width}x${screen.height}`,
            colorDepth: screen.colorDepth,
            pixelRatio: window.devicePixelRatio,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            timezoneOffset: new Date().getTimezoneOffset(),
            plugins: this.getPlugins(),
            canvas: await this.getCanvasFingerprint(),
            webgl: await this.getWebGLFingerprint(),
            audio: await this.getAudioFingerprint(),
            fonts: await this.getFonts(),
            touchSupport: this.getTouchSupport(),
            battery: await this.getBatteryInfo(),
            connection: this.getConnectionInfo()
        };

        this.fingerprint = await this.hashComponents(components);
        return {
            fingerprint: this.fingerprint,
            components
        };
    }

    // Get installed plugins
    getPlugins() {
        const plugins = [];
        for (let i = 0; i < navigator.plugins.length; i++) {
            plugins.push(navigator.plugins[i].name);
        }
        return plugins.sort();
    }

    // Canvas fingerprinting
    async getCanvasFingerprint() {
        try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            canvas.width = 200;
            canvas.height = 50;
            
            ctx.textBaseline = 'top';
            ctx.font = '14px Arial';
            ctx.fillStyle = '#f60';
            ctx.fillRect(125, 1, 62, 20);
            ctx.fillStyle = '#069';
            ctx.fillText('DDS Security 🛡️', 2, 15);
            ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
            ctx.fillText('Device Fingerprint', 4, 17);
            
            return canvas.toDataURL();
        } catch (e) {
            return 'unsupported';
        }
    }

    // WebGL fingerprinting
    async getWebGLFingerprint() {
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            
            if (!gl) return 'unsupported';
            
            const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
            return {
                vendor: gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL),
                renderer: gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
            };
        } catch (e) {
            return 'unsupported';
        }
    }

    // Audio fingerprinting
    async getAudioFingerprint() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return 'unsupported';
            
            const context = new AudioContext();
            const oscillator = context.createOscillator();
            const analyser = context.createAnalyser();
            const gainNode = context.createGain();
            const scriptProcessor = context.createScriptProcessor(4096, 1, 1);
            
            gainNode.gain.value = 0;
            oscillator.connect(analyser);
            analyser.connect(scriptProcessor);
            scriptProcessor.connect(gainNode);
            gainNode.connect(context.destination);
            
            oscillator.start(0);
            
            return new Promise((resolve) => {
                scriptProcessor.onaudioprocess = function(event) {
                    const output = event.outputBuffer.getChannelData(0);
                    const hash = Array.from(output.slice(0, 30)).reduce((a, b) => a + b, 0);
                    oscillator.stop();
                    context.close();
                    resolve(hash.toString());
                };
            });
        } catch (e) {
            return 'unsupported';
        }
    }

    // Detect available fonts
    async getFonts() {
        const baseFonts = ['monospace', 'sans-serif', 'serif'];
        const testFonts = [
            'Arial', 'Verdana', 'Times New Roman', 'Courier New',
            'Georgia', 'Palatino', 'Garamond', 'Bookman', 'Comic Sans MS',
            'Trebuchet MS', 'Impact'
        ];
        
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const text = 'mmmmmmmmmmlli';
        const textSize = '72px';
        
        const baseFontWidths = {};
        baseFonts.forEach(baseFont => {
            ctx.font = `${textSize} ${baseFont}`;
            baseFontWidths[baseFont] = ctx.measureText(text).width;
        });
        
        const availableFonts = [];
        testFonts.forEach(font => {
            let detected = false;
            baseFonts.forEach(baseFont => {
                ctx.font = `${textSize} ${font}, ${baseFont}`;
                const width = ctx.measureText(text).width;
                if (width !== baseFontWidths[baseFont]) {
                    detected = true;
                }
            });
            if (detected) availableFonts.push(font);
        });
        
        return availableFonts;
    }

    // Touch support detection
    getTouchSupport() {
        return {
            maxTouchPoints: navigator.maxTouchPoints,
            touchEvent: 'ontouchstart' in window,
            touchStart: 'TouchEvent' in window
        };
    }

    // Battery information
    async getBatteryInfo() {
        try {
            if ('getBattery' in navigator) {
                const battery = await navigator.getBattery();
                return {
                    charging: battery.charging,
                    level: Math.round(battery.level * 100)
                };
            }
            return 'unsupported';
        } catch (e) {
            return 'unsupported';
        }
    }

    // Connection information
    getConnectionInfo() {
        if ('connection' in navigator) {
            return {
                effectiveType: navigator.connection.effectiveType,
                downlink: navigator.connection.downlink,
                rtt: navigator.connection.rtt
            };
        }
        return 'unsupported';
    }

    // Hash all components
    async hashComponents(components) {
        const str = JSON.stringify(components);
        const encoder = new TextEncoder();
        const data = encoder.encode(str);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    // Get current fingerprint
    getFingerprint() {
        return this.fingerprint;
    }
}

// Real-time Protection Manager
class ProtectionManager {
    constructor() {
        this.deviceFingerprint = new DeviceFingerprint();
        this.protectedApps = new Set();
        this.activeSessions = new Map();
        this.monitoringInterval = null;
    }

    // Initialize protection
    async initialize() {
        const fpData = await this.deviceFingerprint.generate();
        console.log('🛡️ Device fingerprint generated:', fpData.fingerprint.substring(0, 16));
        
        // Register device with backend
        await this.registerDevice(fpData);
        
        // Start monitoring
        this.startMonitoring();
        
        return fpData.fingerprint;
    }

    // Register device with backend
    async registerDevice(fpData) {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const response = await fetch(`${API_URL}/protection/register-device`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(fpData.components)
            });

            const data = await response.json();
            if (data.success) {
                console.log('✅ Device registered successfully');
            }
        } catch (error) {
            console.error('❌ Device registration failed:', error);
        }
    }

    // Protect app
    async protectApp(appName) {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('Not authenticated');
            }

            const fingerprint = this.deviceFingerprint.getFingerprint();
            const ipAddress = await this.getIPAddress();

            const response = await fetch(`${API_URL}/protection/protect-app`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    appName,
                    deviceFingerprint: fingerprint,
                    ipAddress,
                    action: 'ACCESS'
                })
            });

            const data = await response.json();
            
            if (data.allowed) {
                this.protectedApps.add(appName);
                this.activeSessions.set(appName, data.session);
                console.log(`🛡️ ${appName} is now protected`);
                return { success: true, session: data.session };
            } else {
                console.warn(`⚠️ Access to ${appName} denied:`, data.analysis.reason);
                return { success: false, reason: data.analysis.reason };
            }
        } catch (error) {
            console.error(`❌ Failed to protect ${appName}:`, error);
            return { success: false, error: error.message };
        }
    }

    // Unprotect app
    async unprotectApp(appName) {
        const session = this.activeSessions.get(appName);
        if (session) {
            await this.terminateSession(session.sessionId);
            this.activeSessions.delete(appName);
        }
        this.protectedApps.delete(appName);
        console.log(`🔓 ${appName} protection removed`);
    }

    // Get IP address
    async getIPAddress() {
        try {
            const response = await fetch('https://api.ipify.org?format=json');
            const data = await response.json();
            return data.ip;
        } catch (error) {
            return '127.0.0.1';
        }
    }

    // Track activity
    async trackActivity(appName, activityType, details) {
        const session = this.activeSessions.get(appName);
        if (!session) return;

        try {
            const token = localStorage.getItem('token');
            await fetch(`${API_URL}/protection/track-activity`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    sessionId: session.sessionId,
                    activity: {
                        type: activityType,
                        details
                    }
                })
            });
        } catch (error) {
            console.error('Activity tracking failed:', error);
        }
    }

    // Terminate session
    async terminateSession(sessionId) {
        try {
            const token = localStorage.getItem('token');
            await fetch(`${API_URL}/protection/terminate-session`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ sessionId })
            });
        } catch (error) {
            console.error('Session termination failed:', error);
        }
    }

    // Emergency logout
    async emergencyLogout() {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/protection/emergency-logout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();
            
            // Clear local data
            this.protectedApps.clear();
            this.activeSessions.clear();
            localStorage.removeItem('token');
            
            return data;
        } catch (error) {
            console.error('Emergency logout failed:', error);
            throw error;
        }
    }

    // Start real-time monitoring
    startMonitoring() {
        this.monitoringInterval = setInterval(async () => {
            await this.checkSecurityStatus();
        }, 30000); // Check every 30 seconds
    }

    // Stop monitoring
    stopMonitoring() {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = null;
        }
    }

    // Check security status
    async checkSecurityStatus() {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const response = await fetch(`${API_URL}/protection/security-score`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();
            if (data.success) {
                this.updateSecurityScore(data.securityScore);
            }
        } catch (error) {
            console.error('Security check failed:', error);
        }
    }

    // Update security score in UI
    updateSecurityScore(score) {
        const scoreElement = document.getElementById('securityScore');
        if (scoreElement) {
            scoreElement.textContent = score;
            
            // Update color based on score
            if (score >= 80) {
                scoreElement.style.color = '#10b981';
            } else if (score >= 60) {
                scoreElement.style.color = '#f59e0b';
            } else {
                scoreElement.style.color = '#ef4444';
            }
        }
    }

    // Get protected apps
    getProtectedApps() {
        return Array.from(this.protectedApps);
    }

    // Get active sessions
    getActiveSessions() {
        return Array.from(this.activeSessions.entries());
    }
}

// Global protection manager instance
const protectionManager = new ProtectionManager();

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (localStorage.getItem('token')) {
            protectionManager.initialize();
        }
    });
} else {
    if (localStorage.getItem('token')) {
        protectionManager.initialize();
    }
}
