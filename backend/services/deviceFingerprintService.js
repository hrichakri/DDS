// Device Fingerprinting & App Protection Service
const crypto = require('crypto');

class DeviceFingerprintService {
    constructor() {
        this.registeredDevices = new Map();
        this.appSessions = new Map();
    }

    // Generate device fingerprint
    generateFingerprint(deviceData) {
        const {
            userAgent,
            screenResolution,
            timezone,
            language,
            platform,
            plugins,
            canvas,
            webgl
        } = deviceData;

        const fingerprintString = JSON.stringify({
            userAgent,
            screenResolution,
            timezone,
            language,
            platform,
            plugins: plugins?.sort(),
            canvas,
            webgl
        });

        return crypto
            .createHash('sha256')
            .update(fingerprintString)
            .digest('hex');
    }

    // Register device for user
    registerDevice(userId, deviceData) {
        const fingerprint = this.generateFingerprint(deviceData);
        
        if (!this.registeredDevices.has(userId)) {
            this.registeredDevices.set(userId, new Map());
        }

        const userDevices = this.registeredDevices.get(userId);
        userDevices.set(fingerprint, {
            ...deviceData,
            registeredAt: Date.now(),
            lastSeen: Date.now(),
            trusted: true
        });

        return {
            fingerprint,
            deviceId: fingerprint.substring(0, 16),
            trusted: true
        };
    }

    // Verify device
    verifyDevice(userId, fingerprint) {
        const userDevices = this.registeredDevices.get(userId);
        
        if (!userDevices) return { verified: false, reason: 'No devices registered' };
        
        const device = userDevices.get(fingerprint);
        
        if (!device) return { verified: false, reason: 'Unknown device' };
        
        // Update last seen
        device.lastSeen = Date.now();
        
        return {
            verified: true,
            trusted: device.trusted,
            deviceInfo: {
                platform: device.platform,
                registeredAt: device.registeredAt,
                lastSeen: device.lastSeen
            }
        };
    }

    // Get user devices
    getUserDevices(userId) {
        const userDevices = this.registeredDevices.get(userId);
        
        if (!userDevices) return [];
        
        return Array.from(userDevices.entries()).map(([fingerprint, device]) => ({
            deviceId: fingerprint.substring(0, 16),
            platform: device.platform,
            userAgent: device.userAgent,
            registeredAt: device.registeredAt,
            lastSeen: device.lastSeen,
            trusted: device.trusted,
            current: false
        }));
    }

    // Create app session
    createAppSession(userId, appName, deviceFingerprint) {
        const sessionId = crypto.randomBytes(16).toString('hex');
        
        const session = {
            sessionId,
            userId,
            appName,
            deviceFingerprint,
            startTime: Date.now(),
            lastActivity: Date.now(),
            active: true,
            activities: []
        };

        if (!this.appSessions.has(userId)) {
            this.appSessions.set(userId, new Map());
        }

        this.appSessions.get(userId).set(sessionId, session);

        return session;
    }

    // Track app activity
    trackActivity(userId, sessionId, activity) {
        const userSessions = this.appSessions.get(userId);
        
        if (!userSessions) return false;
        
        const session = userSessions.get(sessionId);
        
        if (!session) return false;
        
        session.activities.push({
            type: activity.type,
            timestamp: Date.now(),
            details: activity.details
        });
        
        session.lastActivity = Date.now();
        
        // Keep only last 50 activities
        if (session.activities.length > 50) {
            session.activities = session.activities.slice(-50);
        }
        
        return true;
    }

    // Get active sessions
    getActiveSessions(userId) {
        const userSessions = this.appSessions.get(userId);
        
        if (!userSessions) return [];
        
        return Array.from(userSessions.values())
            .filter(session => session.active)
            .map(session => ({
                sessionId: session.sessionId,
                appName: session.appName,
                startTime: session.startTime,
                lastActivity: session.lastActivity,
                duration: Date.now() - session.startTime,
                activityCount: session.activities.length
            }));
    }

    // Terminate session
    terminateSession(userId, sessionId) {
        const userSessions = this.appSessions.get(userId);
        
        if (!userSessions) return false;
        
        const session = userSessions.get(sessionId);
        
        if (!session) return false;
        
        session.active = false;
        session.endTime = Date.now();
        
        return true;
    }

    // Terminate all sessions
    terminateAllSessions(userId) {
        const userSessions = this.appSessions.get(userId);
        
        if (!userSessions) return 0;
        
        let count = 0;
        userSessions.forEach(session => {
            if (session.active) {
                session.active = false;
                session.endTime = Date.now();
                count++;
            }
        });
        
        return count;
    }

    // Remove device
    removeDevice(userId, fingerprint) {
        const userDevices = this.registeredDevices.get(userId);
        
        if (!userDevices) return false;
        
        return userDevices.delete(fingerprint);
    }

    // Trust/Untrust device
    setDeviceTrust(userId, fingerprint, trusted) {
        const userDevices = this.registeredDevices.get(userId);
        
        if (!userDevices) return false;
        
        const device = userDevices.get(fingerprint);
        
        if (!device) return false;
        
        device.trusted = trusted;
        
        return true;
    }
}

module.exports = new DeviceFingerprintService();
