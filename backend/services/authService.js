const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { users, otpStore, blacklistedTokens } = require('../data/store');
const User = require('../models/userModel');
const UserSchema = require('../models/userSchema');
const mongoose = require('mongoose');

class AuthService {
  async checkExistingUser(email, phone) {
    try {
      // Check MongoDB first
      if (mongoose.connection.readyState === 1) {
        const existingUser = await UserSchema.findOne({
          $or: [{ email }, { phone }]
        });
        if (existingUser) {
          return existingUser.email === email ? { email } : { phone };
        }
      }
    } catch (error) {
      console.error('MongoDB check error:', error.message);
    }
    
    // Fallback to in-memory
    for (let [key, user] of users) {
      if (user.email === email) return { email };
      if (user.phone === phone) return { phone };
    }
    return null;
  }

  async register(userData) {
    const { userId, email, phone, password, name } = userData;

    try {
      // Check MongoDB
      if (mongoose.connection.readyState === 1) {
        const existing = await UserSchema.findOne({
          $or: [{ userId }, { email }, { phone }]
        });
        
        if (existing) {
          if (existing.userId === userId) throw new Error('User ID already exists');
          if (existing.email === email) throw new Error('Email already registered');
          if (existing.phone === phone) throw new Error('Phone number already registered');
        }
      }
    } catch (error) {
      if (error.message.includes('already')) throw error;
      console.error('MongoDB register check error:', error.message);
    }

    // Check in-memory
    if (users.has(userId)) throw new Error('User ID already exists');
    for (let [key, user] of users) {
      if (user.email === email) throw new Error('Email already registered');
      if (user.phone === phone) throw new Error('Phone number already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const userData_clean = {
      userId,
      email,
      phone,
      password: hashedPassword,
      name,
      protectedApps: [],
      language: 'en',
      appsConfigured: false,
      accountFrozen: false
    };

    // Save to MongoDB
    try {
      if (mongoose.connection.readyState === 1) {
        const dbUser = new UserSchema(userData_clean);
        await dbUser.save();
        console.log('✅ User saved to MongoDB:', userId);
      }
    } catch (error) {
      console.error('❌ MongoDB save error:', error.message);
    }
    
    // Also save to in-memory for backward compatibility
    const user = new User(userData_clean);
    users.set(userId, user);
    
    return user;
  }

  generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  storeOTP(contact, otp, method) {
    const otpData = {
      otp,
      contact,
      method,
      createdAt: Date.now(),
      verified: false,
      attempts: 0,
      expiresAt: Date.now() + 300000
    };
    
    otpStore.set(contact, otpData);
    
    setTimeout(() => {
      otpStore.delete(contact);
    }, 300000);

    return otpData;
  }

  verifyOTP(contact, otp) {
    const otpData = otpStore.get(contact);
    
    console.log('Verifying OTP:', { contact, otp, stored: otpData?.otp });
    
    if (!otpData) {
      throw new Error('OTP expired or not found');
    }

    if (Date.now() > otpData.expiresAt) {
      otpStore.delete(contact);
      throw new Error('OTP expired');
    }

    otpData.attempts++;

    if (otpData.attempts > 3) {
      otpStore.delete(contact);
      // Log failed OTP attempts for AI detection
      const sessionService = require('./sessionService');
      sessionService.logActivity(contact, 'otp_failed', { 
        attempts: otpData.attempts,
        reason: 'Too many attempts',
        contact 
      });
      throw new Error('Too many attempts');
    }

    // Convert both to string and trim for comparison
    const storedOTP = String(otpData.otp).trim();
    const enteredOTP = String(otp).trim();
    
    if (storedOTP !== enteredOTP) {
      otpStore.set(contact, otpData);
      // Log failed OTP for AI detection
      const sessionService = require('./sessionService');
      sessionService.logActivity(contact, 'otp_failed', { 
        attempts: otpData.attempts,
        contact 
      });
      throw new Error(`Invalid OTP. Expected: ${storedOTP}, Got: ${enteredOTP}`);
    }

    otpData.verified = true;
    otpStore.set(contact, otpData);
    
    return true;
  }

  async validateCredentials(identifier, password) {
    let user = null;
    
    try {
      // Try MongoDB first
      if (mongoose.connection.readyState === 1) {
        user = await UserSchema.findOne({
          $or: [
            { userId: identifier },
            { email: identifier },
            { phone: identifier }
          ]
        });
        
        if (user) {
          const validPassword = await bcrypt.compare(password, user.password);
          if (!validPassword) throw new Error('Invalid credentials');
          if (user.accountFrozen) throw new Error('Account frozen due to security concerns');
          
          // Sync to in-memory for session management
          const userObj = {
            userId: user.userId,
            email: user.email,
            phone: user.phone,
            password: user.password,
            name: user.name,
            protectedApps: user.protectedApps || [],
            language: user.language || 'en',
            appsConfigured: user.appsConfigured || false,
            accountFrozen: user.accountFrozen || false,
            lastLogin: user.lastLogin,
            createdAt: user.createdAt
          };
          users.set(user.userId, userObj);
          console.log('✅ User synced to in-memory:', user.userId);
          return userObj;
        }
      }
    } catch (error) {
      if (error.message.includes('Invalid') || error.message.includes('frozen')) throw error;
      console.error('MongoDB login error:', error.message);
    }
    
    // Fallback to in-memory
    user = users.get(identifier);
    if (!user) {
      for (let [key, u] of users) {
        if (u.email === identifier || u.phone === identifier) {
          user = u;
          break;
        }
      }
    }
    
    if (!user) throw new Error('Invalid credentials');
    
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) throw new Error('Invalid credentials');
    if (user.accountFrozen) throw new Error('Account frozen due to security concerns');

    return user;
  }

  generateToken(userId, sessionId) {
    return jwt.sign(
      { userId, sessionId },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '24h' }
    );
  }

  invalidateToken(token) {
    blacklistedTokens.add(token);
  }

  clearOTP(contact) {
    otpStore.delete(contact);
  }
}

module.exports = new AuthService();
