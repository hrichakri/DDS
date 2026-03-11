let attackCount = 0;
let detectCount = 0;
let blockCount = 0;
let targetUserId = null;

// Load users on page load
document.addEventListener('DOMContentLoaded', async () => {
    await loadUsers();
    addLog('🟢 Attack simulator ready', 'success');
});

// Load available users
async function loadUsers() {
    try {
        const response = await fetch('http://localhost:5000/api//users');
        const data = await response.json();
        
        const select = document.getElementById('targetUser');
        
        if (data.success && data.users.length > 0) {
            select.innerHTML = '<option value="">-- Select a user --</option>' +
                data.users.map(user => 
                    `<option value="${user.userId}">${user.name} (${user.email})</option>`
                ).join('');
            
            select.addEventListener('change', (e) => {
                targetUserId = e.target.value;
                if (targetUserId) {
                    addLog(`🎯 Target selected: ${e.target.options[e.target.selectedIndex].text}`, 'success');
                }
            });
        } else {
            select.innerHTML = '<option value="">No users available - Please signup first</option>';
        }
    } catch (error) {
        console.error('Failed to load users:', error);
        document.getElementById('targetUser').innerHTML = '<option value="">Error loading users</option>';
    }
}

// Launch attack
async function launchAttack(attackType) {
    if (!targetUserId) {
        alert('⚠️ Please select a target user first!');
        return;
    }

    attackCount++;
    document.getElementById('attackCount').textContent = attackCount;
    
    const attacks = {
        'brute-force': {
            name: 'Brute Force Attack',
            icon: '🔨',
            description: 'Multiple rapid login attempts with wrong passwords'
        },
        'phishing': {
            name: 'Phishing Attempt',
            icon: '🎣',
            description: 'Fake login page trying to steal credentials'
        },
        'session-hijack': {
            name: 'Session Hijacking',
            icon: '🔓',
            description: 'Attempting to steal active session token'
        },
        'bot-attack': {
            name: 'Bot Attack',
            icon: '🤖',
            description: 'Automated bot trying to access account'
        }
    };

    const attack = attacks[attackType];
    
    addLog(`🔴 ATTACK LAUNCHED: ${attack.icon} ${attack.name}`, 'attack');
    addLog(`   Target: ${targetUserId}`, 'attack');
    addLog(`   Method: ${attack.description}`, 'attack');
    
    // Simulate attack delay
    await sleep(1000);
    
    // Send attack to backend
    try {
        const response = await fetch('http://localhost:5000/api//simulate-attack', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: targetUserId,
                attackType: attackType,
                attackName: attack.name
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            await simulateDetection(attack, data);
        }
    } catch (error) {
        console.error('Attack simulation error:', error);
        addLog(`❌ Attack simulation failed`, 'attack');
    }
}

// Simulate detection and blocking
async function simulateDetection(attack, data) {
    await sleep(500);
    
    // AI Detection
    detectCount++;
    document.getElementById('detectCount').textContent = detectCount;
    addLog(`🟡 AI DETECTION: Suspicious activity detected`, 'detect');
    addLog(`   Fraud Score: ${data.fraudScore}/100`, 'detect');
    addLog(`   Risk Level: ${data.riskLevel}`, 'detect');
    
    await sleep(800);
    
    // ML Analysis
    addLog(`🧠 ML ANALYSIS: Pattern matching in progress...`, 'detect');
    await sleep(600);
    addLog(`   ✓ Behavioral analysis complete`, 'detect');
    addLog(`   ✓ Device fingerprint mismatch`, 'detect');
    addLog(`   ✓ Unusual access pattern`, 'detect');
    
    await sleep(1000);
    
    // Block Attack
    blockCount++;
    document.getElementById('blockCount').textContent = blockCount;
    const successRate = ((blockCount / attackCount) * 100).toFixed(0);
    document.getElementById('successRate').textContent = successRate + '%';
    
    addLog(`🟢 ATTACK BLOCKED: ${attack.icon} ${attack.name}`, 'block');
    addLog(`   Action: Access denied`, 'block');
    addLog(`   Alert sent to user`, 'block');
    addLog(`   Session secured`, 'block');
    
    await sleep(500);
    addLog(`✅ System protected - User notified`, 'success');
    addLog(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`, 'success');
}

// Add log entry
function addLog(message, type) {
    const logContainer = document.getElementById('securityLog');
    const entry = document.createElement('div');
    entry.className = `log-entry log-${type}`;
    entry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
    
    logContainer.appendChild(entry);
    logContainer.scrollTop = logContainer.scrollHeight;
    
    // Keep only last 50 entries
    while (logContainer.children.length > 50) {
        logContainer.removeChild(logContainer.firstChild);
    }
}

// Sleep utility
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Auto-refresh stats every 5 seconds
setInterval(() => {
    if (attackCount > 0) {
        const successRate = ((blockCount / attackCount) * 100).toFixed(0);
        document.getElementById('successRate').textContent = successRate + '%';
    }
}, 5000);
