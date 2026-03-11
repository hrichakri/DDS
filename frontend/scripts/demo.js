// DDS AI Features  Script
// Run this in browser console to see AI features in action

console.log('%c🛡️ DDS - AI Security ', 'font-size: 24px; font-weight: bold; color: #4F46E5;');
console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: #4F46E5;');

//  1: Device Fingerprinting
async function DeviceFingerprint() {
    console.log('\n%c📱  1: Device Fingerprinting', 'font-size: 18px; font-weight: bold; color: #10B981;');
    console.log('Generating comprehensive device fingerprint...\n');
    
    const fp = new DeviceFingerprint();
    const result = await fp.generate();
    
    console.log('%c✅ Device Fingerprint Generated:', 'color: #10B981; font-weight: bold;');
    console.log('Fingerprint Hash:', result.fingerprint);
    console.log('\n%cDevice Components:', 'font-weight: bold;');
    console.table({
        'User Agent': result.components.userAgent.substring(0, 50) + '...',
        'Platform': result.components.platform,
        'Screen': result.components.screenResolution,
        'Color Depth': result.components.colorDepth + ' bits',
        'Timezone': result.components.timezone,
        'Languages': result.components.languages.join(', '),
        'CPU Cores': result.components.hardwareConcurrency,
        'Device Memory': result.components.deviceMemory + ' GB',
        'Pixel Ratio': result.components.pixelRatio,
        'Touch Support': result.components.touchSupport.maxTouchPoints + ' points'
    });
    
    console.log('\n%c🔬 Advanced Fingerprints:', 'font-weight: bold;');
    console.log('Canvas Hash:', result.components.canvas.substring(0, 50) + '...');
    console.log('WebGL Vendor:', result.components.webgl.vendor);
    console.log('WebGL Renderer:', result.components.webgl.renderer);
    console.log('Audio Hash:', result.components.audio);
    console.log('Detected Fonts:', result.components.fonts.length + ' fonts');
    
    return result;
}

//  2: AI Risk Analysis
async function AIRiskAnalysis() {
    console.log('\n%c🤖  2: AI Risk Analysis', 'font-size: 18px; font-weight: bold; color: #F59E0B;');
    console.log('Analyzing login attempt with AI...\n');
    
    const testData = {
        userId: '_user_123',
        ipAddress: '192.168.1.100',
        userAgent: navigator.userAgent,
        location: { lat: 28.6139, lng: 77.2090 }, // Delhi
        deviceFingerprint: 'abc123def456',
        timestamp: Date.now()
    };
    
    console.log('%cTest Login Data:', 'font-weight: bold;');
    console.table({
        'User ID': testData.userId,
        'IP Address': testData.ipAddress,
        'Location': `${testData.location.lat}, ${testData.location.lng}`,
        'Device': testData.deviceFingerprint
    });
    
    // Simulate AI analysis
    const riskFactors = {
        'IP Reputation': Math.random() * 0.3,
        'Device Trust': Math.random() * 0.2,
        'Location Anomaly': Math.random() * 0.25,
        'Time Anomaly': Math.random() * 0.15,
        'Behavior Pattern': Math.random() * 0.2
    };
    
    const totalRisk = Object.values(riskFactors).reduce((a, b) => a + b, 0);
    const riskScore = Math.round(totalRisk * 100);
    
    console.log('\n%c📊 AI Risk Analysis Results:', 'font-weight: bold; color: #F59E0B;');
    console.table(Object.entries(riskFactors).reduce((acc, [key, value]) => {
        acc[key] = (value * 100).toFixed(1) + '%';
        return acc;
    }, {}));
    
    console.log('\n%c🎯 Final Risk Score: ' + riskScore + '/100', 
        'font-size: 16px; font-weight: bold; color: ' + 
        (riskScore < 40 ? '#10B981' : riskScore < 70 ? '#F59E0B' : '#EF4444'));
    
    if (riskScore < 40) {
        console.log('%c✅ SAFE - Login allowed', 'color: #10B981; font-weight: bold;');
    } else if (riskScore < 70) {
        console.log('%c⚠️ SUSPICIOUS - Additional verification required', 'color: #F59E0B; font-weight: bold;');
    } else {
        console.log('%c🚫 DANGEROUS - Login blocked', 'color: #EF4444; font-weight: bold;');
    }
    
    return { riskScore, riskFactors };
}

//  3: Threat Detection
function ThreatDetection() {
    console.log('\n%c🔍  3: Threat Detection', 'font-size: 18px; font-weight: bold; color: #EF4444;');
    console.log('Scanning for security threats...\n');
    
    const threats = [
        {
            type: 'BRUTE_FORCE',
            severity: 'HIGH',
            description: 'Multiple failed login attempts detected',
            detected: Math.random() > 0.7,
            count: Math.floor(Math.random() * 15) + 5
        },
        {
            type: 'VPN_PROXY',
            severity: 'MEDIUM',
            description: 'VPN or proxy connection detected',
            detected: Math.random() > 0.6,
            ip: '10.0.0.1'
        },
        {
            type: 'SUSPICIOUS_CLIENT',
            severity: 'MEDIUM',
            description: 'Unusual browser or automated tool',
            detected: Math.random() > 0.8,
            userAgent: 'Python-urllib/3.8'
        },
        {
            type: 'LOCATION_JUMP',
            severity: 'HIGH',
            description: 'Impossible travel detected',
            detected: Math.random() > 0.9,
            distance: '5000 km in 2 hours'
        }
    ];
    
    const detectedThreats = threats.filter(t => t.detected);
    
    if (detectedThreats.length === 0) {
        console.log('%c✅ No threats detected - System secure', 'color: #10B981; font-weight: bold; font-size: 14px;');
    } else {
        console.log('%c⚠️ ' + detectedThreats.length + ' Threats Detected:', 'color: #EF4444; font-weight: bold; font-size: 14px;');
        detectedThreats.forEach((threat, i) => {
            console.log(`\n%c${i + 1}. ${threat.type}`, 'font-weight: bold; color: #EF4444;');
            console.log('   Severity:', threat.severity);
            console.log('   Description:', threat.description);
            if (threat.count) console.log('   Attempts:', threat.count);
            if (threat.ip) console.log('   IP:', threat.ip);
            if (threat.userAgent) console.log('   User Agent:', threat.userAgent);
            if (threat.distance) console.log('   Distance:', threat.distance);
        });
    }
    
    return detectedThreats;
}

//  4: App Protection
function AppProtection() {
    console.log('\n%c📱  4: App Protection System', 'font-size: 18px; font-weight: bold; color: #8B5CF6;');
    console.log('Simulating app protection...\n');
    
    const apps = [
        { name: 'Gmail', icon: '📧', protected: true, sessions: 2 },
        { name: 'Facebook', icon: '📘', protected: true, sessions: 1 },
        { name: 'Banking App', icon: '🏦', protected: true, sessions: 1 },
        { name: 'WhatsApp', icon: '💬', protected: false, sessions: 0 }
    ];
    
    console.log('%c🛡️ Protected Apps Status:', 'font-weight: bold;');
    apps.forEach(app => {
        const status = app.protected ? '✅ PROTECTED' : '❌ UNPROTECTED';
        const color = app.protected ? '#10B981' : '#EF4444';
        console.log(`%c${app.icon} ${app.name}: ${status} (${app.sessions} active sessions)`, 
            `color: ${color}; font-weight: bold;`);
    });
    
    const totalProtected = apps.filter(a => a.protected).length;
    const totalSessions = apps.reduce((sum, a) => sum + a.sessions, 0);
    
    console.log('\n%c📊 Protection Summary:', 'font-weight: bold;');
    console.table({
        'Total Apps': apps.length,
        'Protected Apps': totalProtected,
        'Active Sessions': totalSessions,
        'Protection Rate': Math.round((totalProtected / apps.length) * 100) + '%'
    });
    
    return { apps, totalProtected, totalSessions };
}

//  5: Real-time Monitoring
function RealTimeMonitoring() {
    console.log('\n%c⚡  5: Real-time Monitoring', 'font-size: 18px; font-weight: bold; color: #06B6D4;');
    console.log('Monitoring security events...\n');
    
    const events = [
        { time: 'Just now', event: 'Login attempt', status: 'success', risk: 15 },
        { time: '2 min ago', event: 'App access', status: 'success', risk: 10 },
        { time: '5 min ago', event: 'Device registered', status: 'success', risk: 5 },
        { time: '10 min ago', event: 'Failed OTP', status: 'failed', risk: 65 },
        { time: '15 min ago', event: 'Session created', status: 'success', risk: 20 }
    ];
    
    console.log('%c📋 Recent Security Events:', 'font-weight: bold;');
    events.forEach(event => {
        const icon = event.status === 'success' ? '✅' : '❌';
        const color = event.risk < 30 ? '#10B981' : event.risk < 60 ? '#F59E0B' : '#EF4444';
        console.log(`%c${icon} [${event.time}] ${event.event} - Risk: ${event.risk}%`, 
            `color: ${color}`);
    });
    
    const avgRisk = Math.round(events.reduce((sum, e) => sum + e.risk, 0) / events.length);
    const securityScore = Math.max(0, 100 - avgRisk);
    
    console.log('\n%c🎯 Current Security Score: ' + securityScore + '/100', 
        'font-size: 16px; font-weight: bold; color: ' + 
        (securityScore >= 80 ? '#10B981' : securityScore >= 60 ? '#F59E0B' : '#EF4444'));
    
    return { events, securityScore };
}

//  6: Emergency Logout
function EmergencyLogout() {
    console.log('\n%c🚨  6: Emergency Logout System', 'font-size: 18px; font-weight: bold; color: #DC2626;');
    console.log('Simulating emergency logout...\n');
    
    console.log('%c⚠️ EMERGENCY LOGOUT INITIATED', 'color: #DC2626; font-weight: bold; font-size: 16px; background: #FEE2E2; padding: 8px;');
    
    const steps = [
        '🔊 Playing alarm sound...',
        '🔒 Terminating all sessions...',
        '📱 Logging out from protected apps...',
        '🗑️ Clearing device fingerprints...',
        '🛡️ Securing account...',
        '✅ Emergency logout completed!'
    ];
    
    steps.forEach((step, i) => {
        setTimeout(() => {
            console.log(`%c${step}`, 'color: #DC2626; font-weight: bold;');
            if (i === steps.length - 1) {
                console.log('\n%c🎉 Account Secured Successfully!', 
                    'font-size: 16px; font-weight: bold; color: #10B981; background: #D1FAE5; padding: 8px;');
            }
        }, i * 500);
    });
}

// Run All s
async function runAlls() {
    console.clear();
    console.log('%c🛡️ DDS - Complete AI Security ', 'font-size: 28px; font-weight: bold; color: #4F46E5; text-shadow: 2px 2px 4px rgba(0,0,0,0.2);');
    console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: #4F46E5;');
    console.log('%cRunning comprehensive security nstration...', 'color: #6B7280; font-style: italic;');
    
    await DeviceFingerprint();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    await AIRiskAnalysis();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    ThreatDetection();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    AppProtection();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    RealTimeMonitoring();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    EmergencyLogout();
    
    setTimeout(() => {
        console.log('\n%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: #4F46E5;');
        console.log('%c✨  Complete! All AI features nstrated.', 'font-size: 16px; font-weight: bold; color: #10B981;');
        console.log('%c\nTo test individual features:', 'font-weight: bold;');
        console.log('%c  DeviceFingerprint()  %c- Test device fingerprinting', 'color: #4F46E5;', 'color: #6B7280;');
        console.log('%c  AIRiskAnalysis()     %c- Test AI risk analysis', 'color: #4F46E5;', 'color: #6B7280;');
        console.log('%c  ThreatDetection()    %c- Test threat detection', 'color: #4F46E5;', 'color: #6B7280;');
        console.log('%c  AppProtection()      %c- Test app protection', 'color: #4F46E5;', 'color: #6B7280;');
        console.log('%c  RealTimeMonitoring() %c- Test real-time monitoring', 'color: #4F46E5;', 'color: #6B7280;');
        console.log('%c  EmergencyLogout()    %c- Test emergency logout', 'color: #4F46E5;', 'color: #6B7280;');
    }, 4000);
}

// Make functions globally available
window.DeviceFingerprint = DeviceFingerprint;
window.AIRiskAnalysis = AIRiskAnalysis;
window.ThreatDetection = ThreatDetection;
window.AppProtection = AppProtection;
window.RealTimeMonitoring = RealTimeMonitoring;
window.EmergencyLogout = EmergencyLogout;
window.runAlls = runAlls;

// Auto-run on load
console.log('\n%c💡 Quick Start:', 'font-size: 16px; font-weight: bold; color: #F59E0B;');
console.log('%c  Type: runAlls()  %c- Run complete nstration', 'color: #4F46E5; font-weight: bold;', 'color: #6B7280;');
console.log('%c  Or run individual s listed above', 'color: #6B7280; font-style: italic;');
console.log('\n');
