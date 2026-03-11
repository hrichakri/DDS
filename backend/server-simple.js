require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// In-memory storage
const users = new Map();
const sessions = new Map();

// SIMPLE REGISTER
app.post('/api/auth/simple-register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    
    for (let [key, user] of users) {
      if (user.email === email) {
        return res.status(409).json({ success: false, message: 'Email exists' });
      }
    }

    const userId = 'user_' + Date.now();
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = {
      userId, name, email, phone,
      password: hashedPassword,
      protectedApps: [],
      appsConfigured: false,
      createdAt: Date.now()
    };
    
    users.set(userId, user);
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '24h' });
    
    res.json({ success: true, token, user: { userId, name, email, phone, protectedApps: [], appsConfigured: false } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Registration failed' });
  }
});

// SIMPLE LOGIN
app.post('/api/auth/simple-login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    let user = null;
    for (let [key, u] of users) {
      if (u.email === email) {
        user = u;
        break;
      }
    }
    
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ userId: user.userId }, process.env.JWT_SECRET, { expiresIn: '24h' });
    
    res.json({ success: true, token, user: { userId: user.userId, name: user.name, email: user.email, phone: user.phone, protectedApps: user.protectedApps, appsConfigured: user.appsConfigured } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Login failed' });
  }
});

// ADMIN LOGIN
app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body;
  
  if ((email === 'admin@dds.com' && password === 'Admin@123') || 
      (email === 'mdaimanshafi492@gmail.com' && password === 'Admin@786')) {
    const token = jwt.sign({ email, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '24h' });
    return res.json({ success: true, token, admin: { email, role: 'admin' } });
  }
  
  res.status(401).json({ success: false, message: 'Invalid credentials' });
});

// ADMIN STATS
app.get('/api/admin/stats', (req, res) => {
  res.json({
    success: true,
    stats: {
      totalUsers: users.size,
      totalLogins: sessions.size,
      attackAttempts: 0,
      totalFeedback: 0
    }
  });
});

// ADMIN USERS
app.get('/api/admin/users', (req, res) => {
  const usersList = Array.from(users.values()).map(u => ({
    userId: u.userId,
    name: u.name,
    email: u.email,
    phone: u.phone,
    createdAt: u.createdAt,
    accountFrozen: false
  }));
  
  res.json({ success: true, users: usersList });
});

// USER PROFILE
app.get('/api/user/profile', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = users.get(decoded.userId);
    if (!user) return res.status(404).json({ success: false });
    
    res.json({ success: true, user: { userId: user.userId, name: user.name, email: user.email, phone: user.phone, protectedApps: user.protectedApps, appsConfigured: user.appsConfigured } });
  } catch (error) {
    res.status(401).json({ success: false });
  }
});

// UPDATE APPS
app.post('/api/user/protected-apps', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = users.get(decoded.userId);
    if (!user) return res.status(404).json({ success: false });
    
    user.protectedApps = req.body.apps;
    user.appsConfigured = true;
    users.set(decoded.userId, user);
    
    res.json({ success: true, message: 'Apps updated' });
  } catch (error) {
    res.status(401).json({ success: false });
  }
});

// DASHBOARD STATS
app.get('/api/user/dashboard-stats', (req, res) => {
  res.json({
    success: true,
    stats: {
      securityScore: 95,
      protectedAppsCount: 3,
      activeDevices: 1,
      fraudAlerts: 0,
      accountStatus: 'active'
    }
  });
});

// ACTIVITY
app.get('/api/user/activity', (req, res) => {
  res.json({ success: true, activity: [] });
});

// SESSIONS
app.get('/api/user/sessions', (req, res) => {
  res.json({ success: true, sessions: [] });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🛡️  DDS Backend running on port ${PORT}`);
  console.log(`✅ Simple Auth Mode - NO OTP Required`);
  console.log(`✅ Admin: admin@dds.com / Admin@123\n`);
});
