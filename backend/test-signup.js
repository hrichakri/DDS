const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

async function testSignup() {
  console.log('Testing Signup Flow...\n');
  
  const testData = {
    email: 'test' + Date.now() + '@example.com',
    phone: '+91' + Math.floor(000000 + Math.random() * 9000000000),
    userId: 'testuser' + Date.now(),
    name: 'Test User',
    password: 'Test@123'
  };
  
  console.log('Test Data:', testData);
  
  try {
    // Step 1: Request OTP
    console.log('\n1. Requesting Signup OTP...');
    const otpResponse = await axios.post(`${BASE_URL}/api/auth/request-signup-otp`, {
      email: testData.email,
      phone: testData.phone
    });
    
    console.log('OTP Response:', otpResponse.data);
    const otp = otpResponse.data.otp;
    
    if (!otp) {
      console.error('❌ No OTP received!');
      return;
    }
    
    // Step 2: Verify OTP
    console.log('\n2. Verifying OTP:', otp);
    const verifyResponse = await axios.post(`${BASE_URL}/api/auth/verify-signup-otp`, {
      email: testData.email,
      otp: otp
    });
    
    console.log('Verify Response:', verifyResponse.data);
    
    // Step 3: Register
    console.log('\n3. Registering user...');
    const registerResponse = await axios.post(`${BASE_URL}/api/auth/register`, testData);
    
    console.log('Register Response:', registerResponse.data);
    
    console.log('\n✅ Signup flow completed successfully!');
    
  } catch (error) {
    console.error('\n❌ Error:', error.response?.data || error.message);
  }
}

testSignup();
