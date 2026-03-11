const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Sample data for testing
const sampleUsers = [
  {
    userId: '_user_001',
    name: ' User',
    email: '@example.com',
    phone: '9876543210',
    password: '@123',
    protectedApps: ['gmail', 'facebook', 'banking'],
    language: 'en',
    appsConfigured: true,
    accountFrozen: false
  },
  {
    userId: 'test_user_002',
    name: 'Test User',
    email: 'test@example.com',
    phone: '9876543211',
    password: 'Test@123',
    protectedApps: ['whatsapp', 'instagram', 'upi'],
    language: 'en',
    appsConfigured: true,
    accountFrozen: false
  }
];

async function restoreDatabase() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });
    
    console.log('✅ Connected to MongoDB');
    
    // Import models
    const UserSchema = require('./models/userSchema');
    
    console.log('\n🗑️  Clearing existing data...');
    await UserSchema.deleteMany({});
    
    console.log('📦 Inserting sample users...');
    
    for (const user of sampleUsers) {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      await UserSchema.create({
        ...user,
        password: hashedPassword,
        createdAt: new Date()
      });
      console.log(`   ✅ Created user: ${user.email}`);
    }
    
    console.log('\n✅ Database restored successfully!');
    console.log('\n📋 Sample Users:');
    console.log('   Email: @example.com | Password: @123');
    console.log('   Email: test@example.com | Password: Test@123');
    console.log('\n📋 Admin Login:');
    console.log('   Email: admin@dds.com | Password: Admin@123');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Run restore
restoreDatabase();
