const { fraudAlerts, sessions } = require('../data/store');
const { v4: uuidv4 } = require('uuid');
const sessionService = require('./sessionService');

class FraudService {
  constructor() {
    this.scores = {
      newDevice: 30,
      newLocation: 25,
      unusualTime: 15,
      otpFailures: 20,
      rapidLoginAttempts: 20,
      tokenMismatch: 25,
      rapidIPChange: 20,
      suspiciousPattern: 35
    };
    this.threshold = 60;
    this.loginAttempts = new Map(); // Track login patterns
  }

  analyzeLogin(userId, metadata) {
    let fraudScore = 0;
    const reasons = [];
    
    const userSessions = Array.from(sessions.values())
      .filter(s => s.userId === userId);

    // Machine Learning Pattern Detection
    if (userSessions.length > 0) {
      // New Device Detection
      const knownDevices = new Set(userSessions.map(s => s.device));
      if (!knownDevices.has(metadata.device)) {
        fraudScore += this.scores.newDevice;
        reasons.push('New device detected');
      }

      // New Location/IP Detection
      const knownIPs = new Set(userSessions.map(s => s.ip));
      if (!knownIPs.has(metadata.ip)) {
        fraudScore += this.scores.newLocation;
        reasons.push('New IP address detected');
      }

      // Rapid Login Attempts (Real-time Analytics)
      const recentLogins = userSessions.filter(s => 
        Date.now() - s.createdAt < 300000
      );
      if (recentLogins.length >= 3) {
        fraudScore += this.scores.rapidLoginAttempts;
        reasons.push('Multiple rapid login attempts');
      }

      // Unusual Time Pattern Detection
      const currentHour = new Date().getHours();
      const userLoginHours = userSessions.map(s => new Date(s.createdAt).getHours());
      const avgLoginHour = userLoginHours.reduce((a, b) => a + b, 0) / userLoginHours.length;
      if (Math.abs(currentHour - avgLoginHour) > 6) {
        fraudScore += this.scores.unusualTime;
        reasons.push('Unusual login time detected');
      }

      // Behavioral Pattern Analysis
      const pattern = this.detectSuspiciousPattern(userId, metadata);
      if (pattern.suspicious) {
        fraudScore += this.scores.suspiciousPattern;
        reasons.push(pattern.reason);
      }
    }

    const isFraudulent = fraudScore >= this.threshold;

    if (isFraudulent) {
      this.createAlert(userId, fraudScore, reasons, metadata);
    }

    return {
      isFraudulent,
      fraudScore,
      reasons,
      timestamp: Date.now(),
      riskLevel: this.getRiskLevel(fraudScore)
    };
  }

  detectSuspiciousPattern(userId, metadata) {
    const key = `${userId}_${metadata.ip}`;
    const now = Date.now();
    
    if (!this.loginAttempts.has(key)) {
      this.loginAttempts.set(key, []);
    }
    
    const attempts = this.loginAttempts.get(key);
    attempts.push(now);
    
    // Keep only last 10 minutes
    const recentAttempts = attempts.filter(t => now - t < 600000);
    this.loginAttempts.set(key, recentAttempts);
    
    // Detect brute force pattern
    if (recentAttempts.length > 5) {
      return { suspicious: true, reason: 'Brute force pattern detected' };
    }
    
    return { suspicious: false };
  }

  getRiskLevel(score) {
    if (score >= 80) return 'CRITICAL';
    if (score >= 60) return 'HIGH';
    if (score >= 40) return 'MEDIUM';
    if (score >= 20) return 'LOW';
    return 'SAFE';
  }

  createAlert(userId, score, reasons, metadata) {
    const alertId = uuidv4();
    const alert = {
      alertId,
      userId,
      score,
      reasons,
      metadata,
      ipAddress: metadata.ip || 'Unknown',
      device: metadata.device || 'Unknown',
      timestamp: Date.now(),
      resolved: false,
      action: null,
      riskLevel: this.getRiskLevel(score)
    };
    
    fraudAlerts.set(alertId, alert);
    return alert;
  }

  getUserAlerts(userId) {
    return Array.from(fraudAlerts.values())
      .filter(a => a.userId === userId)
      .sort((a, b) => b.timestamp - a.timestamp);
  }

  resolveAlert(alertId, action) {
    const alert = fraudAlerts.get(alertId);
    if (alert) {
      alert.resolved = true;
      alert.action = action;
      alert.resolvedAt = Date.now();
      fraudAlerts.set(alertId, alert);
    }
  }

  // Real-time threat monitoring
  getRealtimeThreats() {
    const last24Hours = Date.now() - 86400000;
    return Array.from(fraudAlerts.values())
      .filter(a => a.timestamp > last24Hours && !a.resolved)
      .sort((a, b) => b.score - a.score);
  }
}

module.exports = new FraudService();
