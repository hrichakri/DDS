let currentUser = null;
let alarmAudio = null;

document.addEventListener('DOMContentLoaded', async () => {
    if (!isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }
    
    // Check if apps configured
    const user = JSON.parse(localStorage.getItem('dds_user') || '{}');
    if (!user.appsConfigured) {
        window.location.href = 'apps.html?firstTime=true';
        return;
    }
    
    await loadUserProfile();
    await loadDashboardStats();
    await loadRecentActivity();
    
    // Prevent back button after logout
    window.history.pushState(null, '', window.location.href);
    window.onpopstate = function() {
        if (!isAuthenticated()) {
            window.location.href = 'index.html';
        } else {
            window.history.pushState(null, '', window.location.href);
        }
    };
});

async function loadUserProfile() {
    try {
        const response = await fetch(API.USER.PROFILE, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.user;
            document.getElementById('userName').textContent = data.user.name;
            document.getElementById('userEmail').textContent = data.user.email;
            document.getElementById('userAvatar').textContent = data.user.name.charAt(0).toUpperCase();
        }
    } catch (error) {
        console.error('Failed to load profile:', error);
    }
}

async function loadDashboardStats() {
    try {
        // Load real-time security score from protection API
        const securityResponse = await fetch(`${API_URL}/protection/security-score`, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            }
        });
        
        if (securityResponse.ok) {
            const securityData = await securityResponse.json();
            if (securityData.success) {
                document.getElementById('securityScore').textContent = securityData.securityScore;
                
                // Update color based on score
                const scoreElement = document.getElementById('securityScore');
                if (securityData.securityScore >= 80) {
                    scoreElement.style.color = '#10b981';
                } else if (securityData.securityScore >= 60) {
                    scoreElement.style.color = '#f59e0b';
                } else {
                    scoreElement.style.color = '#ef4444';
                }
            }
        }
        
        // Load other stats
        const response = await fetch(API.USER.DASHBOARD_STATS, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            const stats = data.stats;
            document.getElementById('protectedAppsCount').textContent = stats.protectedAppsCount;
            document.getElementById('activeDevices').textContent = stats.activeDevices;
            document.getElementById('fraudAlerts').textContent = stats.fraudAlerts;
            
            if (stats.accountStatus === 'frozen') {
                showAccountFrozenBanner();
            }
        }
    } catch (error) {
        console.error('Failed to load stats:', error);
        // Set default values
        document.getElementById('securityScore').textContent = '85';
        document.getElementById('protectedAppsCount').textContent = '0';
        document.getElementById('activeDevices').textContent = '1';
        document.getElementById('fraudAlerts').textContent = '0';
    }
}

async function loadRecentActivity() {
    try {
        const response = await fetch(API.USER.ACTIVITY + '?limit=10', {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            displayActivity(data.activity);
        }
    } catch (error) {
        console.error('Failed to load activity:', error);
    }
}

function displayActivity(activities) {
    const activityList = document.getElementById('activityList');
    
    if (activities.length === 0) {
        activityList.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 40px;">No recent activity</p>';
        return;
    }
    
    activityList.innerHTML = activities.map(activity => {
        const icon = getActivityIcon(activity.action);
        const time = formatTime(activity.timestamp);
        const aiAnalysis = analyzeActivityWithAI(activity);
        
        return `
            <div class="timeline-item" style="${aiAnalysis.isAttack ? 'border-left: 3px solid #EF4444; background: rgba(239, 68, 68, 0.05);' : ''}">
                <div class="timeline-icon" style="background: ${aiAnalysis.isAttack ? 'rgba(239, 68, 68, 0.1)' : 'rgba(79, 70, 229, 0.1)'}; color: ${aiAnalysis.isAttack ? '#EF4444' : 'var(--primary)'};">
                    ${icon}
                </div>
                <div class="timeline-content">
                    <div class="timeline-title">${formatActivityAction(activity.action)}</div>
                    <div class="timeline-description">${formatActivityMetadata(activity.metadata)}</div>
                    ${aiAnalysis.isAttack ? `
                        <div style="margin-top: 8px; padding: 8px 12px; background: #FEE2E2; border-radius: 8px; display: inline-block;">
                            <span style="color: #991B1B; font-weight: 600; font-size: 12px;">🤖 AI DETECTED: ${aiAnalysis.threat}</span>
                        </div>
                    ` : ''}
                    ${aiAnalysis.recommendation ? `
                        <div style="margin-top: 6px; color: #6B7280; font-size: 13px;">
                            💡 ${aiAnalysis.recommendation}
                        </div>
                    ` : ''}
                    <div class="timeline-time">${time}</div>
                </div>
            </div>
        `;
    }).join('');
}

// AI-powered activity analysis
function analyzeActivityWithAI(activity) {
    const analysis = {
        isAttack: false,
        threat: '',
        recommendation: ''
    };
    
    // Check for attack patterns
    if (activity.action === 'otp_failed') {
        analysis.isAttack = true;
        analysis.threat = 'Failed OTP Attempt - Possible Brute Force';
        analysis.recommendation = 'Monitor for multiple failed attempts';
    }
    
    if (activity.action === 'login_attempt' && activity.metadata.fraudScore > 60) {
        analysis.isAttack = true;
        analysis.threat = 'Suspicious Login Pattern Detected';
        analysis.recommendation = 'Verify device and location';
    }
    
    if (activity.action === 'session_created' && activity.metadata.device) {
        const deviceLower = activity.metadata.device.toLowerCase();
        if (deviceLower.includes('bot') || deviceLower.includes('crawler')) {
            analysis.isAttack = true;
            analysis.threat = 'Bot Activity Detected';
            analysis.recommendation = 'Block this device immediately';
        }
    }
    
    if (activity.action === 'emergency_logout') {
        analysis.isAttack = true;
        analysis.threat = 'Emergency Logout Triggered - Security Breach';
        analysis.recommendation = 'Account secured. Review recent activity';
    }
    
    // Check for rapid actions (potential attack)
    const recentActivities = Array.from(document.querySelectorAll('.timeline-item'));
    if (recentActivities.length > 5) {
        const timestamps = recentActivities.slice(0, 5).map(el => {
            const timeText = el.querySelector('.timeline-time').textContent;
            if (timeText.includes('Just now') || timeText.includes('minutes ago')) {
                return Date.now();
            }
            return 0;
        });
        
        const rapidActions = timestamps.filter(t => t > 0).length;
        if (rapidActions >= 4 && !analysis.isAttack) {
            analysis.isAttack = true;
            analysis.threat = 'Rapid Activity Pattern - Automated Attack';
            analysis.recommendation = 'Enable additional security measures';
        }
    }
    
    return analysis;
}

function getActivityIcon(action) {
    const icons = {
        'session_created': '🔓',
        'session_invalidated': '🔒',
        'protected_apps_updated': '📱',
        'emergency_logout': '🚨',
        'account_unfrozen': '✅',
        'login_attempt': '🔑',
        'otp_failed': '❌'
    };
    return icons[action] || '📋';
}

function formatActivityAction(action) {
    const actions = {
        'session_created': 'New Session Created',
        'session_invalidated': 'Session Terminated',
        'protected_apps_updated': 'Protected Apps Updated',
        'emergency_logout': 'Emergency Logout Triggered',
        'account_unfrozen': 'Account Unfrozen',
        'login_attempt': 'Login Attempt',
        'otp_failed': 'OTP Verification Failed'
    };
    return actions[action] || action;
}

function formatActivityMetadata(metadata) {
    if (metadata.device) {
        return `Device: ${metadata.device.substring(0, 50)}...`;
    }
    if (metadata.apps) {
        return `${metadata.apps.length} apps configured`;
    }
    if (metadata.sessionsTerminated) {
        return `${metadata.sessionsTerminated} sessions terminated`;
    }
    return 'Activity logged';
}

function formatTime(timestamp) {
    const now = Date.now();
    const diff = now - timestamp;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} minutes ago`;
    if (hours < 24) return `${hours} hours ago`;
    return `${days} days ago`;
}

async function triggerEmergencyLogout() {
    const confirmed = confirm('⚠️ EMERGENCY LOGOUT\n\nThis will:\n• Logout from ALL protected apps\n• Terminate ALL active sessions on ALL devices\n• Freeze your account temporarily\n• Clear all device data\n\nAre you sure?');
    
    if (!confirmed) return;
    
    // Play alarm sound
    playAlarmSound();
    
    showLoadingModal('🚨 Securing your account on ALL devices...');
    
    try {
        // Use protection manager for emergency logout
        const result = await protectionManager.emergencyLogout();
        
        stopAlarmSound();
        hideLoadingModal();
        
        if (result.success) {
            clearAuthToken();
            localStorage.removeItem('dds_user');
            
            alert(`🛡️ EMERGENCY LOGOUT COMPLETED\n\n✓ ${result.sessionsTerminated} sessions terminated\n✓ All protected apps logged out on ALL devices\n✓ Account secured everywhere\n\nYou can login again anytime.`);
            
            window.location.replace('index.html');
        } else {
            alert('Emergency logout failed: ' + result.message);
        }
    } catch (error) {
        stopAlarmSound();
        hideLoadingModal();
        console.error('Emergency logout error:', error);
        alert('Emergency logout failed. Please try again.');
    }
}

let alarmInterval = null;
let audioContext = null;
let oscillator = null;

function playAlarmSound() {
    try {
        // Create Web Audio API context
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800; // 800Hz alarm tone
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        
        oscillator.start();
        
        // Create beeping pattern
        let beepCount = 0;
        alarmInterval = setInterval(() => {
            if (beepCount >= 12) { // 6 beeps (on/off)
                stopAlarmSound();
                return;
            }
            
            if (beepCount % 2 === 0) {
                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            } else {
                gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            }
            beepCount++;
        }, 300); // Beep every 300ms
        
    } catch (error) {
        console.error('Alarm sound error:', error);
    }
}

function stopAlarmSound() {
    try {
        if (alarmInterval) {
            clearInterval(alarmInterval);
            alarmInterval = null;
        }
        if (oscillator) {
            oscillator.stop();
            oscillator = null;
        }
        if (audioContext) {
            audioContext.close();
            audioContext = null;
        }
    } catch (error) {
        console.error('Stop alarm error:', error);
    }
}

function showLoadingModal(message) {
    const modal = document.createElement('div');
    modal.id = 'loadingModal';
    modal.style.cssText = 'position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 9999;';
    modal.innerHTML = `
        <div style="background: white; padding: 40px; border-radius: 20px; text-align: center;">
            <div style="font-size: 48px; margin-bottom: 20px;">🚨</div>
            <div style="font-size: 18px; font-weight: 600; color: #111827;">${message}</div>
            <div class="spinner" style="margin: 20px auto;"></div>
        </div>
    `;
    document.body.appendChild(modal);
}

function hideLoadingModal() {
    const modal = document.getElementById('loadingModal');
    if (modal) modal.remove();
}



function showAccountFrozenBanner() {
    const banner = document.createElement('div');
    banner.className = 'alert alert-warning';
    banner.style.position = 'fixed';
    banner.style.top = '0';
    banner.style.left = '0';
    banner.style.right = '0';
    banner.style.zIndex = '1000';
    banner.style.borderRadius = '0';
    banner.style.textAlign = 'center';
    banner.innerHTML = `
        <strong>⚠️ Account Frozen:</strong> Your account is temporarily frozen due to security concerns.
        <button class="btn-secondary" style="margin-left: 20px;" onclick="unfreezeAccount()">Unfreeze Account</button>
        <a href="recovery.html" style="margin-left: 12px; color: var(--primary); text-decoration: underline;">Need Help?</a>
    `;
    document.body.prepend(banner);
}

async function unfreezeAccount() {
    const confirmed = confirm('Are you sure you want to unfreeze your account?\n\nMake sure you have secured all your accounts before proceeding.');
    
    if (!confirmed) return;
    
    try {
        const response = await fetch(API.EMERGENCY.UNFREEZE, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
                'Content-Type': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Account unfrozen successfully!');
            location.reload();
        }
    } catch (error) {
        alert('Failed to unfreeze account');
    }
}
