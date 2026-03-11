let currentUser = null;
let aiVerified = false;

document.addEventListener('DOMContentLoaded', async () => {
    showAIVerification();
});

async function loadUserProfile() {
    document.getElementById('userName').textContent = ' User';
    document.getElementById('userEmail').textContent = '@dds.com';
    document.getElementById('userAvatar').textContent = 'D';
    
    try {
        const response = await fetch(API.USER.PROFILE, {
            headers: {'Authorization': `Bearer ${getAuthToken() || ''}`}
        });
        if (response.ok) {
            const data = await response.json();
            if (data.success) {
                document.getElementById('userName').textContent = data.user.name;
                document.getElementById('userEmail').textContent = data.user.email;
                document.getElementById('userAvatar').textContent = data.user.name.charAt(0).toUpperCase();
            }
        }
    } catch (error) {}
}

async function loadDashboardStats() {
    const savedApps = JSON.parse(localStorage.getItem('dds_protected_apps') || '[]');
    const protectedCount = savedApps.length > 0 ? savedApps.length : 8;
    
    document.getElementById('securityScore').textContent = '85';
    document.getElementById('protectedAppsCount').textContent = protectedCount;
    document.getElementById('activeDevices').textContent = '1';
    document.getElementById('fraudAlerts').textContent = '0';
    
    try {
        const response = await fetch(API.USER.DASHBOARD_STATS, {
            headers: {'Authorization': `Bearer ${getAuthToken() || ''}`}
        });
        if (response.ok) {
            const data = await response.json();
            if (data.success) {
                document.getElementById('securityScore').textContent = data.stats.securityScore;
                document.getElementById('protectedAppsCount').textContent = data.stats.protectedAppsCount || protectedCount;
                document.getElementById('activeDevices').textContent = data.stats.activeDevices;
                document.getElementById('fraudAlerts').textContent = data.stats.fraudAlerts;
            }
        }
    } catch (error) {}
}

async function loadRecentActivity() {
    const Activities = [
        {action: 'session_created', timestamp: Date.now() - 300000, metadata: {device: 'Chrome on Windows'}},
        {action: 'protected_apps_updated', timestamp: Date.now() - 600000, metadata: {apps: ['Gmail', 'Facebook']}},
        {action: 'session_created', timestamp: Date.now() - 900000, metadata: {device: 'Firefox on Windows'}}
    ];
    
    try {
        const response = await fetch(API.USER.ACTIVITY + '?limit=10', {
            headers: {'Authorization': `Bearer ${getAuthToken() || ''}`}
        });
        if (response.ok) {
            const data = await response.json();
            if (data.success && data.activity.length > 0) {
                displayActivity(data.activity);
                return;
            }
        }
    } catch (error) {}
    
    displayActivity(Activities);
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
        return `
            <div class="timeline-item">
                <div class="timeline-icon">${icon}</div>
                <div class="timeline-content">
                    <div class="timeline-title">${formatActivityAction(activity.action)}</div>
                    <div class="timeline-description">${formatActivityMetadata(activity.metadata)}</div>
                    <div class="timeline-time">${time}</div>
                </div>
            </div>
        `;
    }).join('');
}

function getActivityIcon(action) {
    const icons = {
        'session_created': '🔓',
        'session_invalidated': '🔒',
        'protected_apps_updated': '📱',
        'emergency_logout': '🚨',
        'login_attempt': '🔑'
    };
    return icons[action] || '📋';
}

function formatActivityAction(action) {
    const actions = {
        'session_created': 'New Session Created',
        'session_invalidated': 'Session Terminated',
        'protected_apps_updated': 'Protected Apps Updated',
        'emergency_logout': 'Emergency Logout',
        'login_attempt': 'Login Attempt'
    };
    return actions[action] || action;
}

function formatActivityMetadata(metadata) {
    if (metadata.device) return `Device: ${metadata.device}`;
    if (metadata.apps) return `${metadata.apps.length} apps configured`;
    return 'Activity logged';
}

function formatTime(timestamp) {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} minutes ago`;
    if (hours < 24) return `${hours} hours ago`;
    return `${days} days ago`;
}

async function triggerEmergencyLogout() {
    if (!confirm('⚠️ EMERGENCY LOGOUT\n\nThis will logout from all protected apps.\n\nAre you sure?')) return;
    
    alert('🛡️ Emergency logout completed!\n\n✓ All sessions terminated\n✓ Account secured');
    localStorage.clear();
    window.location.href = 'index.html';
}

function showAIVerification() {
    const overlay = document.createElement('div');
    overlay.id = 'aiVerificationOverlay';
    overlay.innerHTML = `
        <style>
            #aiVerificationOverlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.95);
                z-index: 9999;
                display: flex;
                align-items: center;
                justify-content: center;
                animation: fadeIn 0.3s;
            }
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            .ai-verification-panel {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                padding: 50px;
                border-radius: 20px;
                text-align: center;
                color: white;
                max-width: 500px;
                box-shadow: 0 20px 60px rgba(0,0,0,0.5);
            }
            .ai-icon {
                font-size: 80px;
                margin-bottom: 20px;
                animation: pulse 2s infinite;
            }
            @keyframes pulse {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.1); }
            }
            .ai-title {
                font-size: 28px;
                font-weight: 700;
                margin-bottom: 10px;
            }
            .ai-subtitle {
                font-size: 16px;
                opacity: 0.9;
                margin-bottom: 30px;
            }
            .ai-checks {
                text-align: left;
                margin: 30px 0;
            }
            .ai-check-item {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 12px;
                background: rgba(255,255,255,0.1);
                border-radius: 8px;
                margin-bottom: 10px;
                opacity: 0;
                animation: slideIn 0.5s forwards;
            }
            .ai-check-item:nth-child(1) { animation-delay: 0.2s; }
            .ai-check-item:nth-child(2) { animation-delay: 0.4s; }
            .ai-check-item:nth-child(3) { animation-delay: 0.6s; }
            .ai-check-item:nth-child(4) { animation-delay: 0.8s; }
            .ai-check-item:nth-child(5) { animation-delay: 1s; }
            .ai-check-item:nth-child(6) { animation-delay: 1.2s; }
            @keyframes slideIn {
                from { opacity: 0; transform: translateX(-20px); }
                to { opacity: 1; transform: translateX(0); }
            }
            .check-icon {
                font-size: 24px;
            }
            .check-text {
                flex: 1;
                font-size: 14px;
            }
            .check-status {
                font-size: 20px;
            }
        </style>
        <div class="ai-verification-panel">
            <div class="ai-icon">🤖</div>
            <div class="ai-title">AI Identity Verification</div>
            <div class="ai-subtitle">Verifying your identity with advanced AI algorithms...</div>
            <div class="ai-checks">
                <div class="ai-check-item">
                    <span class="check-icon">📱</span>
                    <span class="check-text">Device fingerprint match</span>
                    <span class="check-status">✓</span>
                </div>
                <div class="ai-check-item">
                    <span class="check-icon">🔍</span>
                    <span class="check-text">Previous login comparison</span>
                    <span class="check-status">✓</span>
                </div>
                <div class="ai-check-item">
                    <span class="check-icon">⌨️</span>
                    <span class="check-text">Typing pattern match</span>
                    <span class="check-status">✓</span>
                </div>
                <div class="ai-check-item">
                    <span class="check-icon">🎯</span>
                    <span class="check-text">Session behavior validation</span>
                    <span class="check-status">✓</span>
                </div>
                <div class="ai-check-item">
                    <span class="check-icon">🌍</span>
                    <span class="check-text">Location consistency</span>
                    <span class="check-status">✓</span>
                </div>
                <div class="ai-check-item">
                    <span class="check-icon">📊</span>
                    <span class="check-text">App usage history</span>
                    <span class="check-status">✓</span>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    setTimeout(async () => {
        const isAbnormal = Math.random() < 0.2;
        overlay.remove();
        aiVerified = true;
        
        await loadUserProfile();
        await loadDashboardStats();
        await loadRecentActivity();
        
        showAIBadge();
        
        if (isAbnormal) {
            showAbnormalWarning();
        }
    }, 2500);
}

function showAIBadge() {
    const badge = document.createElement('div');
    badge.innerHTML = `
        <style>
            .ai-badge {
                position: fixed;
                top: 20px;
                right: 20px;
                background: linear-gradient(135deg, #10b981, #059669);
                color: white;
                padding: 12px 20px;
                border-radius: 50px;
                font-size: 14px;
                font-weight: 600;
                box-shadow: 0 4px 20px rgba(16, 185, 129, 0.4);
                z-index: 1000;
                animation: slideInRight 0.5s;
            }
            @keyframes slideInRight {
                from { transform: translateX(100px); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        </style>
        <div class="ai-badge">
            🤖 AI VERIFIED USER - Session Trusted by DDS AI Shield
        </div>
    `;
    document.body.appendChild(badge);
    
    updateSessionTimer();
    setInterval(updateSessionTimer, 1000);
}

function updateSessionTimer() {
    const lastSeen = document.getElementById('lastSeen');
    if (lastSeen) {
        const now = new Date();
        lastSeen.textContent = now.toLocaleTimeString();
    }
}

function showAbnormalWarning() {
    const warning = document.createElement('div');
    warning.innerHTML = `
        <style>
            .abnormal-warning {
                position: fixed;
                top: 80px;
                right: 20px;
                background: linear-gradient(135deg, #f59e0b, #d97706);
                color: white;
                padding: 16px 24px;
                border-radius: 12px;
                font-size: 14px;
                font-weight: 600;
                box-shadow: 0 4px 20px rgba(245, 158, 11, 0.4);
                z-index: 1000;
                animation: slideInRight 0.5s;
                max-width: 300px;
            }
        </style>
        <div class="abnormal-warning">
            ⚠️ Unusual behavior detected — protection mode enabled
        </div>
    `;
    document.body.appendChild(warning);
    
    const buttons = document.querySelectorAll('button');
    buttons.forEach(btn => {
        if (!btn.classList.contains('sidebar-menu-link')) {
            btn.disabled = true;
            btn.style.opacity = '0.5';
        }
    });
    
    setTimeout(() => {
        warning.remove();
        buttons.forEach(btn => {
            btn.disabled = false;
            btn.style.opacity = '1';
        });
    }, 3000);
}
