// AI-Powered Fraud Detection Service
const crypto = require('crypto');

class AIDetectionService {
    constructor() {
        this.suspiciousPatterns = new Map();
        this.userBehaviorProfiles = new Map();
        this.threatDatabase = new Set();
        this.mlThreshold = 0.65; // 65% confidence threshold
    }

    // Analyze login attempt with AI
    async analyzeLoginAttempt(userId, loginData) {
        const {
            ipAddress,
            userAgent,
            location,
            deviceFingerprint,
            timestamp
        } = loginData;

        const riskScore = await this.calculateRiskScore({
            userId,
            ipAddress,
            userAgent,
            location,
            deviceFingerprint,
            timestamp
        });

        const threats = this.detectThreats(loginData);
        const behaviorAnomaly = this.analyzeBehaviorPattern(userId, loginData);

        // Auto-trigger fraud trace if high risk
        if (riskScore >= this.mlThreshold) {
            const fraudTraceService = require('./fraudTraceService');
            await fraudTraceService.processFraudAlert({
                userId,
                ipAddress,
                deviceFingerprint,
                riskScore: Math.round(riskScore * 100),
                threats,
                timestamp,
                attemptedAction: 'LOGIN_ATTEMPT',
                userAgent
            });
        }

        return {
            safe: riskScore < this.mlThreshold,
            riskScore: Math.round(riskScore * 100),
            threats,
            behaviorAnomaly,
            recommendation: this.getRecommendation(riskScore),
            fraudAlertTriggered: riskScore >= this.mlThreshold,
            details: {
                ipReputation: this.checkIPReputation(ipAddress),
                deviceTrust: this.checkDeviceTrust(deviceFingerprint),
                locationAnomaly: this.checkLocationAnomaly(userId, location),
                timeAnomaly: this.checkTimeAnomaly(userId, timestamp)
            }
        };
    }

    // Calculate AI risk score
    async calculateRiskScore(data) {
        let score = 0;
        let weights = {
            ipReputation: 0.25,
            deviceTrust: 0.20,
            locationAnomaly: 0.20,
            timeAnomaly: 0.15,
            behaviorPattern: 0.20
        };

        // IP Reputation Check
        const ipRisk = this.checkIPReputation(data.ipAddress);
        score += ipRisk * weights.ipReputation;

        // Device Trust Score
        const deviceRisk = this.checkDeviceTrust(data.deviceFingerprint);
        score += deviceRisk * weights.deviceTrust;

        // Location Anomaly
        const locationRisk = this.checkLocationAnomaly(data.userId, data.location);
        score += locationRisk * weights.locationAnomaly;

        // Time-based Anomaly
        const timeRisk = this.checkTimeAnomaly(data.userId, data.timestamp);
        score += timeRisk * weights.timeAnomaly;

        // Behavior Pattern Analysis
        const behaviorRisk = this.analyzeBehaviorPattern(data.userId, data);
        score += behaviorRisk * weights.behaviorPattern;

        return Math.min(score, 1);
    }

    // Check IP reputation
    checkIPReputation(ipAddress) {
        // Simulate IP reputation check
        const suspiciousIPs = ['192.168.1.100', '10.0.0.1'];
        
        if (this.threatDatabase.has(ipAddress)) return 1.0;
        if (suspiciousIPs.includes(ipAddress)) return 0.7;
        
        // Check for rapid IP changes
        const recentIPs = this.suspiciousPatterns.get('recent_ips') || [];
        if (recentIPs.length > 5) return 0.6;
        
        return 0.1;
    }

    // Check device trust
    checkDeviceTrust(deviceFingerprint) {
        if (!deviceFingerprint) return 0.8;
        
        const knownDevices = this.suspiciousPatterns.get('known_devices') || new Set();
        
        if (knownDevices.has(deviceFingerprint)) return 0.1;
        
        // New device
        return 0.5;
    }

    // Check location anomaly
    checkLocationAnomaly(userId, location) {
        if (!location) return 0.3;
        
        const userProfile = this.userBehaviorProfiles.get(userId);
        if (!userProfile) return 0.2;
        
        const { commonLocations = [] } = userProfile;
        
        // Check if location is drastically different
        const isCommonLocation = commonLocations.some(loc => 
            this.calculateDistance(loc, location) < 100 // 100km radius
        );
        
        if (!isCommonLocation && commonLocations.length > 0) return 0.8;
        
        return 0.2;
    }

    // Check time-based anomaly
    checkTimeAnomaly(userId, timestamp) {
        const hour = new Date(timestamp).getHours();
        const userProfile = this.userBehaviorProfiles.get(userId);
        
        if (!userProfile) return 0.1;
        
        const { activeHours = [] } = userProfile;
        
        // Unusual time (2 AM - 5 AM)
        if (hour >= 2 && hour <= 5 && !activeHours.includes(hour)) return 0.6;
        
        return 0.1;
    }

    // Analyze behavior pattern
    analyzeBehaviorPattern(userId, data) {
        const profile = this.userBehaviorProfiles.get(userId) || {
            loginAttempts: [],
            devices: new Set(),
            locations: [],
            activeHours: []
        };

        // Check for rapid login attempts
        const recentAttempts = profile.loginAttempts.filter(
            attempt => Date.now() - attempt < 300000 // 5 minutes
        );
        
        if (recentAttempts.length > 5) return 0.9;
        if (recentAttempts.length > 3) return 0.6;
        
        // Update profile
        profile.loginAttempts.push(Date.now());
        if (data.deviceFingerprint) profile.devices.add(data.deviceFingerprint);
        if (data.location) profile.locations.push(data.location);
        profile.activeHours.push(new Date().getHours());
        
        // Keep only recent data
        profile.loginAttempts = profile.loginAttempts.slice(-20);
        profile.locations = profile.locations.slice(-10);
        profile.activeHours = profile.activeHours.slice(-50);
        
        this.userBehaviorProfiles.set(userId, profile);
        
        return 0.2;
    }

    // Detect specific threats
    detectThreats(loginData) {
        const threats = [];
        
        // Brute force detection
        if (this.detectBruteForce(loginData.ipAddress)) {
            threats.push({
                type: 'BRUTE_FORCE',
                severity: 'HIGH',
                description: 'Multiple failed login attempts detected'
            });
        }
        
        // Suspicious user agent
        if (this.detectSuspiciousUserAgent(loginData.userAgent)) {
            threats.push({
                type: 'SUSPICIOUS_CLIENT',
                severity: 'MEDIUM',
                description: 'Unusual browser or automated tool detected'
            });
        }
        
        // VPN/Proxy detection
        if (this.detectVPN(loginData.ipAddress)) {
            threats.push({
                type: 'VPN_PROXY',
                severity: 'MEDIUM',
                description: 'VPN or proxy connection detected'
            });
        }
        
        return threats;
    }

    // Detect brute force
    detectBruteForce(ipAddress) {
        const attempts = this.suspiciousPatterns.get(`attempts_${ipAddress}`) || [];
        const recentAttempts = attempts.filter(time => Date.now() - time < 600000); // 10 min
        
        this.suspiciousPatterns.set(`attempts_${ipAddress}`, recentAttempts);
        
        return recentAttempts.length > 10;
    }

    // Detect suspicious user agent
    detectSuspiciousUserAgent(userAgent) {
        if (!userAgent) return true;
        
        const suspicious = ['bot', 'crawler', 'spider', 'curl', 'wget', 'python'];
        return suspicious.some(term => userAgent.toLowerCase().includes(term));
    }

    // Detect VPN
    detectVPN(ipAddress) {
        // Simplified VPN detection
        const vpnPatterns = ['10.', '172.16.', '192.168.'];
        return vpnPatterns.some(pattern => ipAddress.startsWith(pattern));
    }

    // Calculate distance between locations
    calculateDistance(loc1, loc2) {
        // Simplified distance calculation
        if (!loc1 || !loc2) return 0;
        return Math.abs(loc1.lat - loc2.lat) + Math.abs(loc1.lng - loc2.lng);
    }

    // Get recommendation
    getRecommendation(riskScore) {
        if (riskScore >= 0.8) return 'BLOCK';
        if (riskScore >= 0.65) return 'CHALLENGE';
        if (riskScore >= 0.4) return 'MONITOR';
        return 'ALLOW';
    }

    // Record failed attempt
    recordFailedAttempt(ipAddress) {
        const attempts = this.suspiciousPatterns.get(`attempts_${ipAddress}`) || [];
        attempts.push(Date.now());
        this.suspiciousPatterns.set(`attempts_${ipAddress}`, attempts);
    }

    // Add to threat database
    addThreat(ipAddress) {
        this.threatDatabase.add(ipAddress);
    }

    // Analyze app protection request
    async analyzeAppAccess(userId, appData) {
        const {
            appName,
            deviceFingerprint,
            ipAddress,
            timestamp,
            action
        } = appData;

        const riskScore = await this.calculateAppRiskScore({
            userId,
            appName,
            deviceFingerprint,
            ipAddress,
            timestamp,
            action
        });

        return {
            allowed: riskScore < 0.7,
            riskScore: Math.round(riskScore * 100),
            reason: this.getAppAccessReason(riskScore),
            requiresVerification: riskScore >= 0.5
        };
    }

    // Calculate app-specific risk score
    async calculateAppRiskScore(data) {
        let score = 0;

        // Check if device is registered
        const userProfile = this.userBehaviorProfiles.get(data.userId);
        if (userProfile && !userProfile.devices.has(data.deviceFingerprint)) {
            score += 0.4;
        }

        // Check for sensitive apps
        const sensitiveApps = ['Banking Apps', 'UPI Apps', 'Paytm'];
        if (sensitiveApps.includes(data.appName)) {
            score += 0.2;
        }

        // IP reputation
        score += this.checkIPReputation(data.ipAddress) * 0.4;

        return Math.min(score, 1);
    }

    // Get app access reason
    getAppAccessReason(riskScore) {
        if (riskScore >= 0.7) return 'High risk detected - Access denied';
        if (riskScore >= 0.5) return 'Unusual activity - Verification required';
        return 'Access granted';
    }
}

module.exports = new AIDetectionService();
