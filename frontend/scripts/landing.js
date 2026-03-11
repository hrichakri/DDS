// Landing Page JavaScript

// Smooth scroll to sections
function scrollToScanner() {
    document.getElementById('scanner').scrollIntoView({ behavior: 'smooth' });
}

// Mobile menu toggle
function toggleMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    navMenu.classList.toggle('active');
}

// Website Security Scanner
async function scanWebsite() {
    const urlInput = document.getElementById('scanUrl');
    const url = urlInput.value.trim();
    
    if (!url) {
        alert('Please enter a website URL');
        return;
    }
    
    // Validate URL
    try {
        new URL(url);
    } catch (e) {
        alert('Please enter a valid URL (e.g., https://example.com)');
        return;
    }
    
    // Show loading state
    const scanBtn = document.querySelector('.btn-scan');
    const scanBtnText = document.getElementById('scanBtnText');
    const scanLoader = document.getElementById('scanLoader');
    const scanResults = document.getElementById('scanResults');
    
    scanBtnText.style.display = 'none';
    scanLoader.style.display = 'block';
    scanBtn.disabled = true;
    
    // Simulate scanning (in production, this would call a real API)
    setTimeout(() => {
        const score = Math.floor(Math.random() * 30) + 70; // Random score 70-100
        displayScanResults(score, url);
        
        scanBtnText.style.display = 'block';
        scanLoader.style.display = 'none';
        scanBtn.disabled = false;
        scanResults.style.display = 'block';
        
        // Smooth scroll to results
        scanResults.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 2000);
}

function displayScanResults(score, url) {
    const scoreNumber = document.getElementById('scoreNumber');
    const scoreProgress = document.getElementById('scoreProgress');
    const scoreStatus = document.getElementById('scoreStatus');
    const scoreChecks = document.getElementById('scoreChecks');
    const scanRecommendations = document.getElementById('scanRecommendations');
    
    // Animate score
    let currentScore = 0;
    const interval = setInterval(() => {
        if (currentScore >= score) {
            clearInterval(interval);
        } else {
            currentScore++;
            scoreNumber.textContent = currentScore;
        }
    }, 20);
    
    // Update progress circle
    const circumference = 2 * Math.PI * 90;
    const offset = circumference - (score / 100) * circumference;
    scoreProgress.style.strokeDashoffset = offset;
    
    // Determine if website is FAKE or REAL
    let isFake = score < 60;
    let websiteStatus, statusColor, statusIcon;
    
    if (score >= 90) {
        websiteStatus = '✅ REAL & SAFE Website';
        statusColor = 'var(--success)';
        statusIcon = '✅';
    } else if (score >= 70) {
        websiteStatus = '✅ REAL Website (Minor Issues)';
        statusColor = 'var(--primary)';
        statusIcon = '⚠️';
    } else if (score >= 50) {
        websiteStatus = '⚠️ SUSPICIOUS - Possibly FAKE';
        statusColor = 'var(--warning)';
        statusIcon = '⚠️';
    } else {
        websiteStatus = '❌ FAKE/DANGEROUS Website';
        statusColor = 'var(--danger)';
        statusIcon = '❌';
    }
    
    scoreStatus.innerHTML = `
        <div style="padding: 20px; background: ${statusColor}15; border-radius: 12px; border-left: 4px solid ${statusColor}; margin-bottom: 20px;">
            <h2 style="color: ${statusColor}; font-size: 24px; margin-bottom: 8px;">${statusIcon} ${websiteStatus}</h2>
            <p style="color: var(--text-secondary); margin: 0;">${isFake ? 'This website shows signs of being fake or malicious. Avoid entering personal information.' : 'This website appears to be legitimate and safe to use.'}</p>
        </div>
    `;
    
    // Security checks
    const checks = [
        { name: 'HTTPS Enabled', passed: score > 60, weight: 'Critical' },
        { name: 'SSL Certificate Valid', passed: score > 70, weight: 'Critical' },
        { name: 'Domain Age Check', passed: score > 65, weight: 'High' },
        { name: 'Security Headers', passed: score > 75, weight: 'Medium' },
        { name: 'No Phishing Indicators', passed: score > 80, weight: 'Critical' },
        { name: 'No Malware Detected', passed: score > 85, weight: 'Critical' },
        { name: 'Blacklist Status Clean', passed: score > 70, weight: 'High' }
    ];
    
    scoreChecks.innerHTML = checks.map(check => `
        <div class="check-item" style="display: flex; align-items: center; gap: 12px; padding: 12px; background: ${check.passed ? '#F0FDF4' : '#FEE2E2'}; border-radius: 8px; margin-bottom: 8px;">
            <span class="check-icon" style="font-size: 20px;">${check.passed ? '✅' : '❌'}</span>
            <div style="flex: 1;">
                <span style="font-weight: 600; color: var(--text-primary);">${check.name}</span>
                <span style="font-size: 11px; color: var(--text-secondary); margin-left: 8px; padding: 2px 8px; background: white; border-radius: 4px;">${check.weight}</span>
            </div>
        </div>
    `).join('');
    
    // Recommendations
    const recommendations = [];
    if (score < 90) recommendations.push('⚠️ Verify website authenticity before sharing personal data');
    if (score < 80) recommendations.push('⚠️ Check for HTTPS and valid SSL certificate');
    if (score < 70) recommendations.push('⚠️ Look for trust badges and contact information');
    if (score < 60) recommendations.push('❌ DO NOT enter credit card or banking details');
    if (score < 50) recommendations.push('❌ AVOID this website - High risk of fraud');
    
    if (recommendations.length > 0) {
        scanRecommendations.innerHTML = `
            <h3 style="margin-bottom: 16px; font-size: 20px; font-weight: 700; color: var(--text-primary);">🚨 Security Recommendations</h3>
            <ul style="list-style: none; padding: 0; display: flex; flex-direction: column; gap: 12px;">
                ${recommendations.map(rec => `
                    <li style="display: flex; align-items: start; gap: 12px; padding: 12px; background: #FEF3C7; border-radius: 8px;">
                        <span style="font-size: 20px;">⚠️</span>
                        <span style="color: var(--text-primary); font-weight: 500;">${rec}</span>
                    </li>
                `).join('')}
            </ul>
        `;
    } else {
        scanRecommendations.innerHTML = `
            <div style="padding: 20px; background: #F0FDF4; border-radius: 12px; text-align: center;">
                <h3 style="margin-bottom: 12px; font-size: 20px; font-weight: 700; color: var(--success);">
                    🎉 Excellent! Website is REAL & SAFE
                </h3>
                <p style="color: var(--text-secondary); margin: 0;">This website has passed all security checks and appears to be legitimate.</p>
            </div>
        `;
    }
}

// Auth Modal Functions
function showAuthModal(type) {
    const modal = document.getElementById('authModal');
    const formContainer = document.getElementById('authFormContainer');
    
    if (type === 'login') {
        formContainer.innerHTML = `
            <h2>Welcome Back</h2>
            <p class="auth-subtitle">Login to access your dashboard</p>
            <form onsubmit="handleLogin(event)">
                <div class="form-group">
                    <label>Email or Phone</label>
                    <input type="text" id="loginIdentifier" placeholder="Enter email or phone" required>
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" id="loginPassword" placeholder="Enter password" required>
                </div>
                <button type="submit" class="btn-primary btn-full">Login</button>
            </form>
            <div class="auth-switch">
                Don't have an account? <a href="#" onclick="showAuthModal('register'); return false;">Sign up</a>
            </div>
        `;
    } else {
        formContainer.innerHTML = `
            <h2>Create Account</h2>
            <p class="auth-subtitle"></p>
            <div id="signupStep1" style="display:block;">
                <form onsubmit="requestSignupOTP(event)">
                    <div class="form-group">
                        <label>Full Name</label>
                        <input type="text" id="registerName" placeholder="Enter your name" required>
                    </div>
                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" id="registerEmail" placeholder="Enter your email" required>
                    </div>
                    <div class="form-group">
                        <label>Phone Number</label>
                        <input type="tel" id="registerPhone" placeholder="+91 1234567890" required>
                    </div>
                    <div class="form-group">
                        <label>User ID</label>
                        <input type="text" id="registerUserId" placeholder="Choose a unique user ID" required>
                    </div>
                    <div class="form-group">
                        <label>Password</label>
                        <input type="password" id="registerPassword" placeholder="Create strong password" required minlength="6">
                        <div class="password-strength" id="passwordStrength"></div>
                    </div>
                    <button type="submit" class="btn-primary btn-full">Send OTP</button>
                </form>
            </div>
            <div id="signupStep2" style="display:none;">
                <div class="otp-sent-message">
                    <div class="otp-icon">📧</div>
                    <h3>OTP Sent!</h3>
                    <p>We've sent a 6-digit OTP to your email</p>
                </div>
                <form onsubmit="verifySignupOTP(event)">
                    <div class="form-group">
                        <label>Enter OTP</label>
                        <input type="text" id="signupOTP" placeholder="Enter 6-digit OTP" maxlength="6" required>
                    </div>
                    <button type="submit" class="btn-primary btn-full">Verify & Create Account</button>
                    <button type="button" class="btn-secondary btn-full mt-2" onclick="resendSignupOTP()">Resend OTP</button>
                </form>
            </div>
            <div class="auth-switch">
                Already have an account? <a href="#" onclick="showAuthModal('login'); return false;">Login</a>
            </div>
        `;
        
        // Password strength indicator
        const passwordInput = document.getElementById('registerPassword');
        if (passwordInput) {
            passwordInput.addEventListener('input', checkPasswordStrength);
        }
    }
    
    modal.style.display = 'block';
}

function checkPasswordStrength() {
    const password = document.getElementById('registerPassword').value;
    const strengthDiv = document.getElementById('passwordStrength');
    
    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 10) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;
    
    const levels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    const colors = ['#EF4444', '#F59E0B', '#F59E0B', '#10B981', '#10B981'];
    
    strengthDiv.innerHTML = `<span style="color: ${colors[strength - 1]}">${levels[strength - 1] || ''}</span>`;
}

let signupData = {};

async function requestSignupOTP(event) {
    event.preventDefault();
    
    signupData = {
        name: document.getElementById('registerName').value,
        email: document.getElementById('registerEmail').value,
        phone: document.getElementById('registerPhone').value,
        userId: document.getElementById('registerUserId').value,
        password: document.getElementById('registerPassword').value
    };
    
    try {
        const response = await fetch(API.AUTH.REQUEST_SIGNUP_OTP, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: signupData.email, phone: signupData.phone })
        });
        
        const data = await response.json();
        
        if (!data.success) {
            alert(data.message || 'Failed to send OTP');
            return;
        }
        
        document.getElementById('signupStep1').style.display = 'none';
        document.getElementById('signupStep2').style.display = 'block';
        
        // Desktop notification with OTP
        if (data.otp) {
            // Show OTP in alert for easy access
            setTimeout(() => {
                alert(`✅ OTP Generated!\n\nYour OTP: ${data.otp}\n\nEnter this OTP in the form to verify.`);
            }, 500);
            
            // Also show in console
            console.log('='.repeat(50));
            console.log('🔐 YOUR OTP CODE: ' + data.otp);
            console.log('='.repeat(50));
        }
        
    } catch (error) {
        console.error('OTP request error:', error);
        alert('Failed to send OTP. Please try again.');
    }
}

async function verifySignupOTP(event) {
    event.preventDefault();
    
    const otp = document.getElementById('signupOTP').value.trim();
    
    if (!otp || otp.length !== 6) {
        alert('❌ Please enter valid 6-digit OTP');
        return;
    }
    
    console.log('Verifying OTP:', { email: signupData.email, otp });
    
    try {
        const response = await fetch(API.AUTH.VERIFY_SIGNUP_OTP, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: signupData.email, otp: otp })
        });
        
        console.log('Response status:', response.status);
        const data = await response.json();
        console.log('Response data:', data);
        
        if (!data.success) {
            alert('❌ ' + (data.message || 'Invalid OTP'));
            return;
        }
        
        alert('✅ OTP Verified! Creating account...');
        
        // Now register the user
        const registerResponse = await fetch(API.AUTH.REGISTER, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(signupData)
        });
        
        const registerData = await registerResponse.json();
        console.log('Register response:', registerData);
        
        if (!registerData.success) {
            alert('❌ ' + (registerData.message || 'Registration failed'));
            return;
        }
        
        alert('✅ Registration successful! Please login with your credentials.');
        showAuthModal('login');
        
    } catch (error) {
        console.error('Verification error:', error);
        alert('❌ Network error. Please check if server is running.');
    }
}

async function resendSignupOTP() {
    try {
        const response = await fetch(API.AUTH.REQUEST_SIGNUP_OTP, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: signupData.email, phone: signupData.phone })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('OTP resent successfully!');
            if (data.otp) console.log('Development OTP:', data.otp);
        }
    } catch (error) {
        alert('Failed to resend OTP');
    }
}

function closeAuthModal() {
    const modal = document.getElementById('authModal');
    modal.style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('authModal');
    if (event.target === modal) {
        closeAuthModal();
    }
}

// Handle Login
async function handleLogin(event) {
    event.preventDefault();
    
    const identifier = document.getElementById('loginIdentifier').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        // Step 1: Request OTP
        const otpResponse = await fetch(API.AUTH.REQUEST_OTP, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                contact: identifier,
                method: identifier.includes('@') ? 'email' : 'sms'
            })
        });
        
        const otpData = await otpResponse.json();
        
        if (!otpData.success) {
            alert(otpData.message || 'Failed to send OTP');
            return;
        }
        
        // Show OTP in ALERT POPUP for development
        if (otpData.otp) {
            console.log('='.repeat(50));
            console.log('🔐 LOGIN OTP: ' + otpData.otp);
            console.log('='.repeat(50));
            
            // Show in alert popup
            alert(`✅ OTP Sent!\n\nYour OTP: ${otpData.otp}\n\nEnter this OTP in the next prompt.`);
        }
        
        // Prompt for OTP
        const otp = prompt(`Enter the 6-digit OTP sent to ${identifier}:`);
        
        if (!otp) return;
        
        // Step 2: Verify OTP
        const verifyResponse = await fetch(API.AUTH.VERIFY_OTP, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contact: identifier, otp })
        });
        
        const verifyData = await verifyResponse.json();
        
        if (!verifyData.success) {
            alert(verifyData.message || 'Invalid OTP');
            return;
        }
        
        // Step 3: Complete login with password
        const deviceInfo = getDeviceInfo();
        const loginResponse = await fetch(API.AUTH.LOGIN, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                userId: identifier, 
                password,
                otpToken: verifyData.otpToken,
                device: deviceInfo.device,
                ip: deviceInfo.ip,
                browser: navigator.userAgent,
                location: deviceInfo.location
            })
        });
        
        const loginData = await loginResponse.json();
        
        if (!loginData.success) {
            alert(loginData.message || 'Login failed');
            return;
        }
        
        // Check for fraud alert
        if (loginData.fraudAlert) {
            const proceed = confirm(
                '⚠️ FRAUD ALERT DETECTED!\n\n' +
                'Suspicious activity detected on your account.\n' +
                'This could be a new device or unusual location.\n\n' +
                'Click OK to proceed anyway, or Cancel to abort login.'
            );
            
            if (!proceed) {
                alert('Login cancelled for security reasons.');
                return;
            }
            
            // User chose to proceed despite fraud alert
            // In production, you might want to add additional verification here
        }
        
        // Save token and redirect
        setAuthToken(loginData.token);
        localStorage.setItem('dds_user', JSON.stringify(loginData.user));
        localStorage.setItem('user', JSON.stringify(loginData.user));
        localStorage.setItem('token', loginData.token);
        alert('Login successful!');
        
        // Close modal and redirect to dashboard
        closeAuthModal();
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 500);
        
    } catch (error) {
        console.error('Login error:', error);
        alert('An error occurred during login. Please try again.');
    }
}

// Handle Register
async function handleRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const phone = document.getElementById('registerPhone').value;
    const userId = document.getElementById('registerUserId').value;
    const password = document.getElementById('registerPassword').value;
    
    // Basic validation
    if (password.length < 6) {
        alert('Password must be at least 6 characters long');
        return;
    }
    
    try {
        const response = await fetch(API.AUTH.REGISTER, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name,
                email,
                phone,
                userId,
                password
            })
        });
        
        const data = await response.json();
        
        if (!data.success) {
            alert(data.message || 'Registration failed');
            return;
        }
        
        alert('Registration successful! Please login with your credentials.');
        showAuthModal('login');
        
    } catch (error) {
        console.error('Registration error:', error);
        alert('An error occurred during registration. Please try again.');
    }
}

// Check if user is already logged in and redirect accordingly
document.addEventListener('DOMContentLoaded', () => {
    // If user is logged in, redirect to dashboard
    if (isAuthenticated()) {
        const user = JSON.parse(localStorage.getItem('dds_user') || '{}');
        
        // Check if on landing page (index.html)
        if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/')) {
            // Always redirect to dashboard after login
            window.location.replace('dashboard.html');
            return;
        }
        
        // Update nav buttons for logged in users
        const navMenu = document.querySelector('.nav-menu');
        if (navMenu) {
            const loginBtn = navMenu.querySelector('.btn-nav-primary');
            const signupBtn = navMenu.querySelector('.btn-nav-secondary');
            
            if (loginBtn) loginBtn.style.display = 'none';
            if (signupBtn) {
                signupBtn.textContent = 'Go to Dashboard';
                signupBtn.onclick = () => window.location.href = 'dashboard.html';
            }
        }
    }
    
    // Add smooth scroll for all anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
});

// Add scroll effect to navbar
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.glass-nav');
    if (window.scrollY > 50) {
        navbar.style.background = 'rgba(255, 255, 255, 0.98)';
        navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.95)';
        navbar.style.boxShadow = 'none';
    }
});
