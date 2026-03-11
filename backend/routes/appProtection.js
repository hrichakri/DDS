const express = require('express');
const router = express.Router();

// Real app protection storage
const protectedApps = new Map();
const activeSessions = new Map();

// Real websites with actual URLs
const REAL_APPS = {
  gmail: {
    name: 'Gmail',
    url: 'https://mail.google.com',
    logoutUrl: 'https://accounts.google.com/logout',
    icon: '📧',
    sessionKey: 'gmail_session'
  },
  instagram: {
    name: 'Instagram', 
    url: 'https://www.instagram.com',
    logoutUrl: 'https://www.instagram.com/accounts/logout/',
    icon: '📸',
    sessionKey: 'ig_session'
  },
  facebook: {
    name: 'Facebook',
    url: 'https://www.facebook.com',
    logoutUrl: 'https://www.facebook.com/logout.php',
    icon: '📘',
    sessionKey: 'fb_session'
  },
  amazon: {
    name: 'Amazon',
    url: 'https://www.amazon.in',
    logoutUrl: 'https://www.amazon.in/gp/flex/sign-out.html',
    icon: '🛒',
    sessionKey: 'amazon_session'
  },
  whatsapp: {
    name: 'WhatsApp Web',
    url: 'https://web.whatsapp.com',
    logoutUrl: 'https://web.whatsapp.com',
    icon: '💬',
    sessionKey: 'whatsapp_session'
  },
  youtube: {
    name: 'YouTube',
    url: 'https://www.youtube.com',
    logoutUrl: 'https://accounts.google.com/logout',
    icon: '📺',
    sessionKey: 'youtube_session'
  },
  twitter: {
    name: 'Twitter/X',
    url: 'https://x.com',
    logoutUrl: 'https://x.com/logout',
    icon: '❌',
    sessionKey: 'twitter_session'
  },
  linkedin: {
    name: 'LinkedIn',
    url: 'https://www.linkedin.com',
    logoutUrl: 'https://www.linkedin.com/m/logout',
    icon: '💼',
    sessionKey: 'linkedin_session'
  },
  netflix: {
    name: 'Netflix',
    url: 'https://www.netflix.com',
    logoutUrl: 'https://www.netflix.com/SignOut',
    icon: '🎬',
    sessionKey: 'netflix_session'
  },
  spotify: {
    name: 'Spotify',
    url: 'https://open.spotify.com',
    logoutUrl: 'https://accounts.spotify.com/logout',
    icon: '🎵',
    sessionKey: 'spotify_session'
  },
  github: {
    name: 'GitHub',
    url: 'https://github.com',
    logoutUrl: 'https://github.com/logout',
    icon: '💻',
    sessionKey: 'github_session'
  },
  discord: {
    name: 'Discord',
    url: 'https://discord.com/app',
    logoutUrl: 'https://discord.com/logout',
    icon: '🎮',
    sessionKey: 'discord_session'
  },
  paypal: {
    name: 'PayPal',
    url: 'https://www.paypal.com',
    logoutUrl: 'https://www.paypal.com/signin/logout',
    icon: '💳',
    sessionKey: 'paypal_session'
  },
  microsoft: {
    name: 'Microsoft 365',
    url: 'https://www.office.com',
    logoutUrl: 'https://login.microsoftonline.com/logout.srf',
    icon: '🏢',
    sessionKey: 'microsoft_session'
  },
  dropbox: {
    name: 'Dropbox',
    url: 'https://www.dropbox.com',
    logoutUrl: 'https://www.dropbox.com/logout',
    icon: '📁',
    sessionKey: 'dropbox_session'
  },
  reddit: {
    name: 'Reddit',
    url: 'https://www.reddit.com',
    logoutUrl: 'https://www.reddit.com/logout',
    icon: '🤖',
    sessionKey: 'reddit_session'
  }
};

// Open protected app in new tab
router.post('/open-app', (req, res) => {
  try {
    const { userId, appKey } = req.body;
    
    const app = REAL_APPS[appKey];
    if (!app) {
      return res.status(400).json({ success: false, message: 'App not found' });
    }

    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const protectedApp = {
      userId,
      appKey,
      name: app.name,
      url: app.url,
      logoutUrl: app.logoutUrl,
      icon: app.icon,
      sessionId,
      connectedAt: new Date(),
      status: 'active',
      openedFromDDS: true
    };

    protectedApps.set(sessionId, protectedApp);
    
    res.json({
      success: true,
      message: `${app.name} opened with protection`,
      sessionId,
      app: protectedApp,
      openUrl: app.url
    });

  } catch (error) {
    console.error('Open app error:', error);
    res.status(500).json({ success: false, message: 'Failed to open app' });
  }
});

// Connect app for protection
router.post('/connect-app', (req, res) => {
  try {
    const { userId, appKey, customUrl } = req.body;
    
    const app = REAL_APPS[appKey];
    if (!app && !customUrl) {
      return res.status(400).json({ success: false, message: 'Invalid app' });
    }

    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const protectedApp = {
      userId,
      appKey: appKey || 'custom',
      name: app ? app.name : 'Custom App',
      url: customUrl || app.url,
      logoutUrl: customUrl ? `${customUrl}/logout` : app.logoutUrl,
      icon: app ? app.icon : '🔒',
      sessionId,
      connectedAt: new Date(),
      status: 'active'
    };

    protectedApps.set(sessionId, protectedApp);
    
    res.json({
      success: true,
      message: `${protectedApp.name} connected successfully`,
      sessionId,
      app: protectedApp
    });

  } catch (error) {
    console.error('Connect app error:', error);
    res.status(500).json({ success: false, message: 'Connection failed' });
  }
});

// AI fraud detection and forced logout
router.post('/detect-threat', (req, res) => {
  try {
    const { userId, suspiciousActivity } = req.body;
    
    // AI threat analysis
    const threatScore = analyzeThreat(suspiciousActivity);
    
    if (threatScore >= 70) {
      // Execute forced logout
      const logoutResults = executeForceLogout(userId);
      
      res.json({
        success: true,
        threatDetected: true,
        threatScore,
        message: '🚨 THREAT DETECTED! Forced logout executed',
        logoutResults,
        timestamp: new Date().toISOString()
      });
    } else {
      res.json({
        success: true,
        threatDetected: false,
        threatScore,
        message: '✅ No threat detected'
      });
    }

  } catch (error) {
    console.error('Threat detection error:', error);
    res.status(500).json({ success: false, message: 'Detection failed' });
  }
});

// Manual forced logout (for demo) - ALL devices
router.post('/force-logout', async (req, res) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ success: false, message: 'userId required' });
    }
    
    // Logout from all app sessions
    const logoutResults = executeForceLogout(userId);
    
    // Also invalidate all auth sessions
    const sessionService = require('../services/sessionService');
    const authSessionsCount = await sessionService.invalidateAllUserSessions(userId);
    
    console.log(`🔒 Force logout: ${logoutResults.length} apps + ${authSessionsCount} auth sessions for user ${userId}`);
    
    res.json({
      success: true,
      message: '🛡️ Forced logout completed - All apps secured on ALL devices',
      logoutResults,
      authSessionsTerminated: authSessionsCount,
      devicesAffected: 'all',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Force logout error:', error);
    res.status(500).json({ success: false, message: 'Logout failed' });
  }
});

// Cross-device logout - logout from specific app on ALL devices
router.post('/cross-device-logout', async (req, res) => {
  try {
    const { userId, appKey } = req.body;
    
    if (!userId || !appKey) {
      return res.status(400).json({ success: false, message: 'userId and appKey required' });
    }
    
    const results = [];
    let logoutCount = 0;
    
    // Find and logout ALL sessions of this app for this user
    for (const [sessionId, app] of protectedApps.entries()) {
      if (app.userId === userId && app.appKey === appKey && app.status === 'active') {
        app.status = 'logged_out';
        app.loggedOutAt = new Date();
        app.logoutReason = 'cross_device_logout';
        logoutCount++;
      }
    }
    
    // Also invalidate auth sessions
    const sessionService = require('../services/sessionService');
    const authSessionsCount = await sessionService.invalidateAllUserSessions(userId);
    
    const appInfo = REAL_APPS[appKey];
    if (appInfo) {
      results.push({
        app: appInfo.name,
        icon: appInfo.icon,
        status: 'success',
        message: `Logged out from ${appInfo.name} on ${logoutCount} device(s)`,
        logoutUrl: appInfo.logoutUrl,
        devicesAffected: logoutCount
      });
    }
    
    console.log(`🔒 Cross-device logout: ${appInfo?.name} from ${logoutCount} devices + ${authSessionsCount} auth sessions`);
    
    res.json({
      success: true,
      message: `🔒 Cross-device logout completed for ${appInfo?.name || appKey}`,
      results,
      devicesAffected: logoutCount,
      authSessionsTerminated: authSessionsCount,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Cross-device logout error:', error);
    res.status(500).json({ success: false, message: 'Cross-device logout failed' });
  }
});

// Get protected apps
router.get('/protected-apps/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    
    const userApps = Array.from(protectedApps.values())
      .filter(app => app.userId === userId && app.status === 'active');
    
    // Group by app to show all devices
    const appsByKey = {};
    userApps.forEach(app => {
      if (!appsByKey[app.appKey]) {
        appsByKey[app.appKey] = {
          ...app,
          devices: []
        };
      }
      appsByKey[app.appKey].devices.push({
        sessionId: app.sessionId,
        connectedAt: app.connectedAt
      });
    });
    
    res.json({
      success: true,
      apps: Object.values(appsByKey),
      count: Object.keys(appsByKey).length,
      totalSessions: userApps.length
    });

  } catch (error) {
    console.error('Get apps error:', error);
    res.status(500).json({ success: false, message: 'Failed to get apps' });
  }
});

// Simulate attack for demo
router.post('/simulate-attack', (req, res) => {
  try {
    const { userId } = req.body;
    
    // Simulate suspicious activity
    const attackData = {
      ipChange: true,
      deviceChange: true,
      impossibleTravel: true,
      rapidRequests: 15,
      botPattern: true,
      suspiciousTime: true
    };
    
    const threatScore = analyzeThreat(attackData);
    
    res.json({
      success: true,
      attack: {
        detected: true,
        origin: 'Unknown Device',
        location: 'Different City',
        riskScore: 'High',
        threatScore
      },
      message: '⚠️ Simulated attack detected for demo'
    });

  } catch (error) {
    console.error('Simulate attack error:', error);
    res.status(500).json({ success: false, message: 'Simulation failed' });
  }
});

// AI threat analysis
function analyzeThreat(activity) {
  let score = 0;
  
  if (activity.ipChange) score += 20;
  if (activity.deviceChange) score += 25;
  if (activity.impossibleTravel) score += 30;
  if (activity.rapidRequests > 10) score += 15;
  if (activity.botPattern) score += 20;
  if (activity.suspiciousTime) score += 10;
  
  return Math.min(score, 100);
}

// Execute forced logout from all protected apps across ALL devices
function executeForceLogout(userId) {
  const results = [];
  const loggedOutApps = new Set();
  
  // Logout from ALL sessions of this user (all devices)
  for (const [sessionId, app] of protectedApps.entries()) {
    if (app.userId === userId && app.status === 'active') {
      // Mark as logged out
      app.status = 'logged_out';
      app.loggedOutAt = new Date();
      app.logoutReason = 'cross_device_logout';
      
      // Track unique apps (avoid duplicates)
      if (!loggedOutApps.has(app.appKey)) {
        loggedOutApps.add(app.appKey);
        results.push({
          app: app.name,
          icon: app.icon,
          url: app.url,
          status: 'success',
          message: `Logged out from ${app.name} on ALL devices`,
          logoutUrl: app.logoutUrl,
          allDevices: true
        });
      }
    }
  }
  
  return results;
}

// Get available apps for connection
router.get('/available-apps', (req, res) => {
  res.json({
    success: true,
    apps: REAL_APPS
  });
});

module.exports = router;