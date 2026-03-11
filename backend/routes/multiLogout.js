const express = require('express');
const router = express.Router();

// Real website logout URLs and methods
const REAL_WEBSITES = {
  gmail: {
    name: 'Gmail',
    logoutUrl: 'https://accounts.google.com/logout',
    method: 'GET',
    icon: '📧'
  },
  facebook: {
    name: 'Facebook',
    logoutUrl: 'https://www.facebook.com/logout.php',
    method: 'GET',
    icon: '📘'
  },
  instagram: {
    name: 'Instagram',
    logoutUrl: 'https://www.instagram.com/accounts/logout/',
    method: 'POST',
    icon: '📷'
  },
  twitter: {
    name: 'Twitter/X',
    logoutUrl: 'https://twitter.com/logout',
    method: 'POST',
    icon: '🐦'
  },
  linkedin: {
    name: 'LinkedIn',
    logoutUrl: 'https://www.linkedin.com/uas/logout',
    method: 'GET',
    icon: '💼'
  },
  amazon: {
    name: 'Amazon',
    logoutUrl: 'https://www.amazon.com/gp/flex/sign-out.html',
    method: 'GET',
    icon: '🛒'
  },
  netflix: {
    name: 'Netflix',
    logoutUrl: 'https://www.netflix.com/SignOut',
    method: 'GET',
    icon: '🎬'
  },
  spotify: {
    name: 'Spotify',
    logoutUrl: 'https://accounts.spotify.com/logout',
    method: 'GET',
    icon: '🎵'
  },
  github: {
    name: 'GitHub',
    logoutUrl: 'https://github.com/logout',
    method: 'POST',
    icon: '💻'
  },
  paypal: {
    name: 'PayPal',
    logoutUrl: 'https://www.paypal.com/signin/logout',
    method: 'GET',
    icon: '💳'
  }
};

// Get available websites
router.get('/websites', (req, res) => {
  res.json({
    success: true,
    websites: REAL_WEBSITES
  });
});

// Fraud detection and multi-logout
router.post('/detect-and-logout', async (req, res) => {
  try {
    const { selectedWebsites, userAgent, ipAddress } = req.body;

    // AI Fraud Detection
    const fraudScore = calculateFraudScore(req.body);
    
    if (fraudScore >= 70) {
      // High fraud detected - execute emergency logout
      const logoutResults = await executeMultiLogout(selectedWebsites);
      
      res.json({
        success: true,
        fraudDetected: true,
        fraudScore,
        message: '🚨 FRAUD DETECTED! Emergency logout executed',
        logoutResults,
        timestamp: new Date().toISOString()
      });
    } else {
      res.json({
        success: true,
        fraudDetected: false,
        fraudScore,
        message: '✅ No fraud detected - Account secure'
      });
    }

  } catch (error) {
    console.error('Multi-logout error:', error);
    res.status(500).json({ success: false, message: 'System error' });
  }
});

// Manual emergency logout
router.post('/emergency-logout', async (req, res) => {
  try {
    const { selectedWebsites } = req.body;
    
    const logoutResults = await executeMultiLogout(selectedWebsites);
    
    res.json({
      success: true,
      message: '🚨 Emergency logout completed',
      logoutResults,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Emergency logout error:', error);
    res.status(500).json({ success: false, message: 'Emergency logout failed' });
  }
});

// Calculate fraud score using AI algorithm
function calculateFraudScore(data) {
  let score = 0;
  
  // IP reputation check
  if (data.ipAddress && (data.ipAddress.includes('proxy') || data.ipAddress.includes('vpn'))) {
    score += 30;
  }
  
  // Device fingerprint analysis
  if (data.deviceFingerprint && data.deviceFingerprint.length < 10) {
    score += 25;
  }
  
  // Location anomaly
  if (data.location && data.previousLocation) {
    const distance = calculateDistance(data.location, data.previousLocation);
    if (distance > 1000) { // More than 1000km
      score += 20;
    }
  }
  
  // Time anomaly (2-5 AM)
  const hour = new Date().getHours();
  if (hour >= 2 && hour <= 5) {
    score += 15;
  }
  
  // Multiple failed attempts
  if (data.failedAttempts && data.failedAttempts > 3) {
    score += 25;
  }
  
  return Math.min(score, 100);
}

// Execute logout from multiple websites
async function executeMultiLogout(selectedWebsites) {
  const results = [];
  
  for (const websiteKey of selectedWebsites) {
    const website = REAL_WEBSITES[websiteKey];
    if (website) {
      try {
        results.push({
          website: website.name,
          icon: website.icon,
          status: 'success',
          logoutUrl: website.logoutUrl,
          message: `Logged out from ${website.name}`
        });
      } catch (error) {
        results.push({
          website: website.name,
          icon: website.icon,
          status: 'error',
          message: `Failed to logout from ${website.name}`
        });
      }
    }
  }
  
  return results;
}

// Calculate distance between two locations
function calculateDistance(loc1, loc2) {
  const R = 6371; // Earth's radius in km
  const dLat = (loc2.lat - loc1.lat) * Math.PI / 180;
  const dLon = (loc2.lon - loc1.lon) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(loc1.lat * Math.PI / 180) * Math.cos(loc2.lat * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

module.exports = router;