require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const emergencyRoutes = require('./routes/emergency');
const chatbotRoutes = require('./routes/chatbot');
const adminRoutes = require('./routes/admin');
const monitoringRoutes = require('./routes/monitoring');
const Routes = require('./routes/');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/', Routes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'DDS Backend Running',
    mongodb: 'Connected'
  });
});

// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Start server
app.listen(PORT, async () => {
  console.log(`\n🛡️  DDS Backend running on port ${PORT}`);
  console.log(`📧 Email: ${process.env.EMAIL_USER ? 'Configured ✅' : 'Console fallback ⚠️'}`);
  console.log(`📱 SMS: Console fallback ⚠️`);
  
  // Connect MongoDB
  try {
    const mongoose = require('mongoose');
    const mongoURI = process.env.MONGODB_URI;
    
    if (mongoURI) {
      console.log('\n🔄 Connecting to MongoDB...');
      mongoose.set('strictQuery', false);
      
      await mongoose.connect(mongoURI, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });
      
      console.log('✅ MongoDB Connected Successfully');
      console.log(`📊 Database: ${mongoose.connection.name}`);
      
      // Load existing data
      const dataLoader = require('./services/dataLoader');
      await dataLoader.loadAllData();
      dataLoader.startPeriodicSync(5);
      
    } else {
      console.log('⚠️  No MongoDB URI found - using in-memory storage');
    }
  } catch (error) {
    console.error('❌ MongoDB Error:', error.message);
    console.log('⚠️  Using in-memory storage');
  }
  
  console.log('\n✅ Server ready!\n');
});
