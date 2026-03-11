// Real-time Monitoring & App Protection Routes
const express = require('express');
const router = express.Router();
const aiDetection = require('../services/aiDetectionService');
const deviceService = require('../services/deviceFingerprintService');
const authMiddleware = require('../middleware/authMiddleware');

// Analyze login attempt with AI
router.post('/analyze-login', async (req, res) => {
    try {
        const {
            userId,
            ipAddress,
            userAgent,
            location,
            deviceFingerprint,
            timestamp
        } = req.body;

        const analysis = await aiDetection.analyzeLoginAttempt(userId, {
            ipAddress,
            userAgent,
            location,
            deviceFingerprint,
            timestamp: timestamp || Date.now()
        });

        res.json({
            success: true,
            analysis
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Analysis failed',
            error: error.message
        });
    }
});

// Register device
router.post('/register-device', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const deviceData = req.body;

        const result = deviceService.registerDevice(userId, deviceData);

        res.json({
            success: true,
            message: 'Device registered successfully',
            device: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Device registration failed',
            error: error.message
        });
    }
});

// Verify device
router.post('/verify-device', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const { fingerprint } = req.body;

        const result = deviceService.verifyDevice(userId, fingerprint);

        res.json({
            success: result.verified,
            ...result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Device verification failed',
            error: error.message
        });
    }
});

// Get user devices
router.get('/devices', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const devices = deviceService.getUserDevices(userId);

        res.json({
            success: true,
            devices
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch devices',
            error: error.message
        });
    }
});

// Remove device
router.delete('/devices/:fingerprint', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const { fingerprint } = req.params;

        const removed = deviceService.removeDevice(userId, fingerprint);

        res.json({
            success: removed,
            message: removed ? 'Device removed' : 'Device not found'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to remove device',
            error: error.message
        });
    }
});

// Protect app access
router.post('/protect-app', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const {
            appName,
            deviceFingerprint,
            ipAddress,
            action
        } = req.body;

        const analysis = await aiDetection.analyzeAppAccess(userId, {
            appName,
            deviceFingerprint,
            ipAddress,
            timestamp: Date.now(),
            action
        });

        if (analysis.allowed) {
            const session = deviceService.createAppSession(
                userId,
                appName,
                deviceFingerprint
            );

            res.json({
                success: true,
                allowed: true,
                session: {
                    sessionId: session.sessionId,
                    appName: session.appName
                },
                analysis
            });
        } else {
            res.json({
                success: false,
                allowed: false,
                analysis
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'App protection check failed',
            error: error.message
        });
    }
});

// Track app activity
router.post('/track-activity', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const { sessionId, activity } = req.body;

        const tracked = deviceService.trackActivity(userId, sessionId, activity);

        res.json({
            success: tracked,
            message: tracked ? 'Activity tracked' : 'Session not found'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Activity tracking failed',
            error: error.message
        });
    }
});

// Get active sessions
router.get('/sessions', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const sessions = deviceService.getActiveSessions(userId);

        res.json({
            success: true,
            sessions
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch sessions',
            error: error.message
        });
    }
});

// Terminate session
router.post('/terminate-session', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const { sessionId } = req.body;

        const terminated = deviceService.terminateSession(userId, sessionId);

        res.json({
            success: terminated,
            message: terminated ? 'Session terminated' : 'Session not found'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Session termination failed',
            error: error.message
        });
    }
});

// Emergency logout - terminate all sessions on ALL devices
router.post('/emergency-logout', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Terminate all app sessions
        const appSessionsCount = deviceService.terminateAllSessions(userId);
        
        // Also invalidate all auth sessions from sessionService
        const sessionService = require('../services/sessionService');
        const authSessionsCount = await sessionService.invalidateAllUserSessions(userId);
        
        console.log(`🚨 Emergency logout: ${appSessionsCount} app sessions + ${authSessionsCount} auth sessions terminated for user ${userId}`);

        res.json({
            success: true,
            message: `All sessions terminated on ALL devices`,
            sessionsTerminated: appSessionsCount + authSessionsCount,
            appSessions: appSessionsCount,
            authSessions: authSessionsCount
        });
    } catch (error) {
        console.error('Emergency logout error:', error);
        res.status(500).json({
            success: false,
            message: 'Emergency logout failed',
            error: error.message
        });
    }
});

// Get security score
router.get('/security-score', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Calculate security score based on various factors
        const devices = deviceService.getUserDevices(userId);
        const sessions = deviceService.getActiveSessions(userId);
        
        let score = 100;
        
        // Deduct points for untrusted devices
        const untrustedDevices = devices.filter(d => !d.trusted).length;
        score -= untrustedDevices * 10;
        
        // Deduct points for too many active sessions
        if (sessions.length > 5) score -= 15;
        
        // Deduct points for old devices
        const oldDevices = devices.filter(d => 
            Date.now() - d.lastSeen > 30 * 24 * 60 * 60 * 1000
        ).length;
        score -= oldDevices * 5;
        
        score = Math.max(0, Math.min(100, score));
        
        res.json({
            success: true,
            securityScore: score,
            factors: {
                totalDevices: devices.length,
                trustedDevices: devices.filter(d => d.trusted).length,
                activeSessions: sessions.length,
                oldDevices
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to calculate security score',
            error: error.message
        });
    }
});

// Get real-time threats
router.get('/threats', authMiddleware, async (req, res) => {
    try {
        // Simulate real-time threat detection
        const threats = [
            {
                id: 1,
                type: 'SUSPICIOUS_LOGIN',
                severity: 'MEDIUM',
                description: 'Login attempt from new location',
                timestamp: Date.now() - 300000,
                status: 'MONITORED'
            }
        ];

        res.json({
            success: true,
            threats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch threats',
            error: error.message
        });
    }
});

module.exports = router;
