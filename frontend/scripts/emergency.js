let alarmAudio = null;
let autoSecureTimeout = null;

function showFraudAlert(fraudData, credentials) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.id = 'fraudAlertModal';
    
    playAlarm();
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 700px; background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%); color: white; animation: shake 0.5s;">
            <h2 style="color: white; margin-bottom: 24px; font-size: 36px; text-align: center;">
                🚨 SUSPICIOUS ACTIVITY DETECTED
            </h2>
            <div style="background: rgba(255,255,255,0.15); padding: 28px; border-radius: 16px; margin-bottom: 28px; backdrop-filter: blur(10px);">
                <p style="font-size: 24px; margin-bottom: 20px; font-weight: 700; text-align: center;">
                    Fraud Score: ${fraudData.fraudScore}/100
                </p>
                <h3 style="color: white; margin-bottom: 16px; font-size: 20px; font-weight: 600;">Detected Threats:</h3>
                <ul style="list-style: none; padding: 0; font-size: 17px;">
                    ${fraudData.reasons.map(r => `
                        <li style="margin-bottom: 12px; padding: 12px; background: rgba(0,0,0,0.25); border-radius: 8px; border-left: 4px solid white;">
                            ⚠️ ${r}
                        </li>
                    `).join('')}
                </ul>
            </div>
            <p style="margin-bottom: 28px; font-size: 19px; font-weight: 500; text-align: center; line-height: 1.6;">
                Do you want DDS to secure your accounts immediately?<br>
                <span style="font-size: 15px; opacity: 0.9;">All sessions will be terminated and account will be frozen</span>
            </p>
            <div style="display: flex; gap: 20px; justify-content: center; margin-bottom: 20px;">
                <button onclick="handleSecureNow('${credentials.userId}', '${credentials.password}', '${credentials.otpToken}')" 
                        style="background: white; color: #EF4444; font-size: 20px; padding: 18px 40px; font-weight: 700; border: none; border-radius: 12px; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.3); transition: all 0.3s;">
                    🛡️ SECURE NOW
                </button>
                <button onclick="handleIgnoreAlert('${credentials.userId}', '${credentials.password}', '${credentials.otpToken}')" 
                        style="background: rgba(255,255,255,0.2); color: white; border: 2px solid white; font-size: 18px; padding: 16px 32px; font-weight: 600; border-radius: 12px; cursor: pointer; transition: all 0.3s;">
                    Continue Anyway
                </button>
            </div>
            <p style="margin-top: 24px; font-size: 15px; opacity: 0.85; text-align: center; animation: pulse 2s infinite;">
                ⏱️ Auto-securing in <span id="countdown">30</span> seconds if no action taken...
            </p>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    startCountdown();
    
    autoSecureTimeout = setTimeout(() => {
        handleSecureNow(credentials.userId, credentials.password, credentials.otpToken);
    }, 30000);
}

function startCountdown() {
    let seconds = 30;
    const countdownEl = document.getElementById('countdown');
    
    const interval = setInterval(() => {
        seconds--;
        if (countdownEl) {
            countdownEl.textContent = seconds;
        }
        if (seconds <= 0) {
            clearInterval(interval);
        }
    }, 1000);
}

function playAlarm() {
    alarmAudio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGGS57OihUBELTKXh8bllHAU2jdXvzn0pBSh+zPDajzsKElyx6OyrWBQLSKHe8sFuIwUrgc7y2Yk2CBhkuezooVARDEyl4fG5ZRwFNo3V7859KQUofsz');
    alarmAudio.loop = true;
    alarmAudio.play().catch(() => {});
    
    setTimeout(() => {
        stopAlarm();
    }, 60000);
}

function stopAlarm() {
    if (alarmAudio) {
        alarmAudio.pause();
        alarmAudio = null;
    }
}

function clearAlertTimeouts() {
    stopAlarm();
    if (autoSecureTimeout) {
        clearTimeout(autoSecureTimeout);
        autoSecureTimeout = null;
    }
}

async function handleSecureNow(userId, password, otpToken) {
    clearAlertTimeouts();
    
    const modal = document.getElementById('fraudAlertModal');
    if (modal) modal.remove();
    
    showLoadingModal('Securing your account...');
    
    try {
        const response = await fetch(API.EMERGENCY.SECURE_ACCOUNT, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({})
        });
        
        const data = await response.json();
        
        hideLoadingModal();
        
        if (data.success) {
            clearAuthToken();
            localStorage.removeItem('dds_user');
            
            alert(`🛡️ ACCOUNT SECURED\n\n✓ ${data.sessionsTerminated} sessions terminated\n✓ Account frozen for security\n✓ All tokens invalidated\n\nPlease visit the recovery page to unlock your account.`);
            
            window.location.replace('recovery.html');
        } else {
            alert('Failed to secure account: ' + data.message);
        }
    } catch (error) {
        hideLoadingModal();
        alert('Failed to secure account. Please try again.');
    }
}

async function handleIgnoreAlert(userId, password, otpToken) {
    clearAlertTimeouts();
    
    const modal = document.getElementById('fraudAlertModal');
    if (modal) modal.remove();
    
    try {
        await fetch(API.EMERGENCY.IGNORE_ALERT, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({})
        });
        
        const deviceInfo = getDeviceInfo();
        const response = await fetch(API.AUTH.LOGIN, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                userId, 
                password, 
                otpToken,
                ...deviceInfo
            })
        });
        
        const data = await response.json();
        
        if (data.success && !data.fraudAlert) {
            setAuthToken(data.token);
            localStorage.setItem('dds_user', JSON.stringify(data.user));
            
            if (!data.user.appsConfigured) {
                window.location.href = 'apps.html?firstTime=true';
            } else {
                window.location.href = 'dashboard.html';
            }
        }
    } catch (error) {
        alert('Login failed. Please try again.');
        closeAuthModal();
    }
}

function showLoadingModal(message) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.id = 'loadingModal';
    modal.innerHTML = `
        <div class="modal-content" style="text-align: center; background: linear-gradient(135deg, #4F46E5 0%, #8B5CF6 100%); color: white;">
            <div class="spinner" style="border-color: rgba(255,255,255,0.3); border-top-color: white; margin: 0 auto 24px;"></div>
            <h3 style="color: white; font-size: 24px;">${message}</h3>
        </div>
    `;
    document.body.appendChild(modal);
}

function hideLoadingModal() {
    const modal = document.getElementById('loadingModal');
    if (modal) modal.remove();
}
