// System Status Checker
console.log('%c🛡️ DDS System Status Check', 'font-size: 20px; font-weight: bold; color: #4F46E5;');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

// Check 1: Authentication Status
console.log('%c1. Authentication Status', 'font-weight: bold; color: #10B981;');
const token = localStorage.getItem('dds_token');
const user = localStorage.getItem('dds_user');
console.log('Token exists:', !!token);
console.log('User data exists:', !!user);
if (user) {
    try {
        const userData = JSON.parse(user);
        console.log('User:', userData.email || userData.phone);
    } catch (e) {
        console.log('User data corrupted');
    }
}
console.log('');

// Check 2: Backend Connection
console.log('%c2. Backend Connection', 'font-weight: bold; color: #10B981;');
fetch('http://localhost:5000/')
    .then(res => res.text())
    .then(data => {
        console.log('✅ Backend is running:', data);
    })
    .catch(err => {
        console.log('❌ Backend is NOT running');
        console.log('Please start backend: cd backend && npm start');
    });

// Check 3: Protection Manager
console.log('%c3. Protection Manager', 'font-weight: bold; color: #10B981;');
if (typeof protectionManager !== 'undefined') {
    console.log('✅ Protection Manager loaded');
} else {
    console.log('❌ Protection Manager not loaded');
}
console.log('');

// Check 4: Current Page
console.log('%c4. Current Page', 'font-weight: bold; color: #10B981;');
console.log('URL:', window.location.href);
console.log('Page:', window.location.pathname.split('/').pop() || 'index.html');
console.log('');

// Check 5: Navigation Fix
console.log('%c5. Navigation Status', 'font-weight: bold; color: #10B981;');
if (!token) {
    console.log('⚠️ Not logged in - Dashboard navigation disabled');
    console.log('To access dashboard:');
    console.log('1. Click "Get Started" button');
    console.log('2. Sign up with email');
    console.log('3. Verify OTP');
    console.log('4. Login');
} else {
    console.log('✅ Logged in - Dashboard navigation enabled');
}
console.log('');

// Quick Fix Function
console.log('%c6. Quick Actions', 'font-weight: bold; color: #F59E0B;');
console.log('Available commands:');
console.log('%c  checkStatus()     %c- Run this check again', 'color: #4F46E5;', 'color: #6B7280;');
console.log('%c  testLogin()       %c- Test login flow', 'color: #4F46E5;', 'color: #6B7280;');
console.log('%c  clearData()       %c- Clear all data and restart', 'color: #4F46E5;', 'color: #6B7280;');
console.log('%c  goToDashboard()   %c- Go to dashboard (if logged in)', 'color: #4F46E5;', 'color: #6B7280;');

// Make functions global
window.checkStatus = function() {
    location.reload();
};

window.testLogin = function() {
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
        console.log('Click "Get Started" button to begin signup');
    } else {
        window.location.href = 'index.html';
    }
};

window.clearData = function() {
    localStorage.clear();
    sessionStorage.clear();
    console.log('✅ All data cleared');
    console.log('Redirecting to home...');
    setTimeout(() => window.location.href = 'index.html', 1000);
};

window.goToDashboard = function() {
    if (localStorage.getItem('dds_token')) {
        window.location.href = 'dashboard.html';
    } else {
        console.log('❌ Please login first');
        console.log('Run: testLogin()');
    }
};

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('%c✨ Status check complete!', 'font-weight: bold; color: #10B981;');
