// Test Cross-Device Logout
// Run this in browser console after login

async function testCrossDeviceLogout() {
    console.log('🧪 Testing Cross-Device Logout...\n');
    
    const token = localStorage.getItem('dds_token') || localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('dds_user') || localStorage.getItem('user') || '{}');
    
    if (!token) {
        console.error('❌ Not logged in! Please login first.');
        return;
    }
    
    console.log('✅ User:', user.email || user.name);
    console.log('✅ Token found\n');
    
    // Test 1: Emergency Logout
    console.log('📱 Test 1: Emergency Logout (All Devices)');
    try {
        const response = await fetch('http://localhost:3000/api/protection/emergency-logout', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        const data = await response.json();
        console.log('Response:', data);
        
        if (data.success) {
            console.log(`✅ Success! ${data.sessionsTerminated} sessions terminated`);
            console.log(`   - App Sessions: ${data.appSessions || 0}`);
            console.log(`   - Auth Sessions: ${data.authSessions || 0}`);
        } else {
            console.log('❌ Failed:', data.message);
        }
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
    
    console.log('\n✅ Test Complete!');
    console.log('💡 Check: All devices should be logged out now');
}

// Run test
console.log('🔐 Cross-Device Logout Test Ready!');
console.log('📝 Run: testCrossDeviceLogout()');
