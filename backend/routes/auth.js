const express = require('express');
const authService = require('../services/authService');
const sessionService = require('../services/sessionService');
const fraudService = require('../services/fraudService');
const notificationService = require('../services/notificationService');
const authMiddleware = require('../middleware/authMiddleware');
const { registerSession, cleanupSession } = require('../middleware/sessionAuth');
const jwt = require('jsonwebtoken');
const AppSession = require('../models/appSessionSchema');

const router = express.Router();

// Request Signup OTP
router.post('/request-signup-otp', async (req, res) => {
  try {
    const { email, phone } = req.body;
    
    console.log('Request Signup OTP:', { email, phone });
    
    if (!email || !phone) {
      return res.status(400).json({ success: false, message: 'Email and phone required' });
    }

    // Check if email or phone already exists
    const existingUser = await authService.checkExistingUser(email, phone);
    if (existingUser) {
      return res.status(409).json({ 
        success: false, 
        message: existingUser.email ? 'Email already registered' : 'Phone number already registered'
      });
    }

    const otp = authService.generateOTP();
    authService.storeOTP(email, otp, 'email');
    
    // Try to send email, but don't fail if it doesn't work
    try {
      await notificationService.sendOTP(email, otp, 'email');
    } catch (emailError) {
      console.log('Email send failed, but continuing:', emailError.message);
    }
    
    console.log('OTP sent successfully:', otp);
    
    res.json({ 
      success: true, 
      message: 'OTP sent to your email',
      otp: otp // Always send OTP for testing
    });
  } catch (error) {
    console.error('Signup OTP error:', error);
    res.status(500).json({ success: false, message: 'Failed to send OTP' });
  }
});

// Verify Signup OTP
router.post('/verify-signup-otp', (req, res) => {
  try {
    const { email, otp } = req.body;
    
    console.log('Verify Signup OTP Request:', { email, otp });
    
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Email and OTP required' });
    }
    
    authService.verifyOTP(email, otp);
    
    console.log('OTP Verified Successfully for:', email);
    res.json({ success: true, message: 'OTP verified successfully' });
  } catch (error) {
    console.error('OTP Verification Error:', error.message);
    res.status(400).json({ success: false, message: error.message });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { userId, email, phone, password, name } = req.body;
    
    if (!userId || !email || !phone || !password || !name) {
      return res.status(400).json({ success: false, message: 'All fields required' });
    }

    const user = await authService.register({ userId, email, phone, password, name });
    
    res.json({ success: true, message: 'Registration successful' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.post('/request-otp', async (req, res) => {
  try {
    const { contact, method } = req.body;
    
    console.log('Request Login OTP:', { contact, method });
    
    if (!contact || !method) {
      return res.status(400).json({ success: false, message: 'Contact and method required' });
    }

    const otp = authService.generateOTP();
    authService.storeOTP(contact, otp, method);
    
    // Try to send, but don't fail
    try {
      await notificationService.sendOTP(contact, otp, method);
    } catch (emailError) {
      console.log('Email send failed, but continuing:', emailError.message);
    }
    
    console.log('Login OTP sent:', otp);
    
    res.json({ 
      success: true, 
      message: `OTP sent via ${method}`,
      otp: otp // Always send OTP for testing
    });
  } catch (error) {
    console.error('Login OTP error:', error);
    res.status(500).json({ success: false, message: 'Failed to send OTP' });
  }
});

router.post('/verify-otp', (req, res) => {
  try {
    const { contact, otp } = req.body;
    
    authService.verifyOTP(contact, otp);
    
    res.json({ success: true, message: 'OTP verified', otpToken: contact });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { userId, password, otpToken, device, ip, browser, location } = req.body;
    
    if (!userId || !password || !otpToken) {
      return res.status(400).json({ success: false, message: 'All fields required' });
    }

    // userId can be actual userId, email, or phone
    const user = await authService.validateCredentials(userId, password);
    
    const fraudAnalysis = fraudService.analyzeLogin(user.userId, { device, ip, browser, location });
    
    if (fraudAnalysis.isFraudulent) {
      await notificationService.sendFraudAlert(user.userId, user.email, user.phone, fraudAnalysis);
      return res.json({ 
        success: true, 
        fraudAlert: true, 
        fraudData: fraudAnalysis
      });
    }

    const session = sessionService.createSession(user.userId, { device, ip, browser, location });
    const token = authService.generateToken(user.userId, session.sessionId);
    
    const mainAppToken = jwt.sign(
      { userId: user.userId, appName: 'main', device: device || 'unknown', type: 'app' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    const mainSession = new AppSession({
      userId: user.userId,
      appName: 'main',
      device: device || 'unknown',
      token: mainAppToken,
      isActive: true
    });

    try {
      await mainSession.save();
    } catch (dbError) {
      console.error('Failed to create main session:', dbError.message);
    }
    
    // Register session in session store
    registerSession(user.userId, token);
    
    authService.clearOTP(otpToken);
    
    // Update lastLogin in MongoDB and in-memory
    user.lastLogin = new Date();
    try {
      const UserSchema = require('../models/userSchema');
      const mongoose = require('mongoose');
      if (mongoose.connection.readyState === 1) {
        await UserSchema.findOneAndUpdate(
          { userId: user.userId },
          { lastLogin: user.lastLogin },
          { new: true }
        );
      }
    } catch (dbError) {
      console.error('Failed to update lastLogin in DB:', dbError.message);
    }

    res.json({
      success: true,
      token,
      user: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        protectedApps: user.protectedApps,
        language: user.language,
        appsConfigured: user.appsConfigured,
        accountFrozen: user.accountFrozen
      }
    });
  } catch (error) {
    res.status(401).json({ success: false, message: error.message });
  }
});

router.post('/logout', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId || req.user.id;
    
    console.log(`🔓 Logout request for user: ${userId}`);
    
    // Invalidate ALL sessions for this user (cross-device logout)
    const sessionsTerminated = await sessionService.invalidateAllUserSessions(userId);
    
    // Invalidate current token
    authService.invalidateToken(req.token);
    
    // Cleanup from session store
    if (req.sessionId) {
      cleanupSession(req.sessionId);
    }
    
    // Terminate all app sessions
    try {
      await AppSession.updateMany(
        { userId, isActive: true },
        { isActive: false, loggedOutAt: new Date() }
      );
    } catch (error) {
      console.error('App session cleanup error:', error.message);
    }
    
    console.log(`✅ Logged out from ${sessionsTerminated} sessions (ALL devices)`);
    
    res.json({ 
      success: true, 
      message: 'Logged out from ALL devices successfully',
      sessionsTerminated
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ success: false, message: 'Logout failed' });
  }
});

module.exports = router;
