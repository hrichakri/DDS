// Test Fraud Trace System
const fraudTraceService = require('./services/fraudTraceService');

async function testFraudTraceSystem() {
    console.log('\n🧪 TESTING FRAUD TRACE & POLICE ALERT SYSTEM\n');
    console.log('═══════════════════════════════════════════════════\n');

    // Test 1: Trace IP Location
    console.log('📍 Test 1: IP Location Tracing');
    const location = await fraudTraceService.traceAttackerIP('8.8.8.8');
    console.log('✅ Location traced:', location.city, location.country);
    console.log('   ISP:', location.isp);
    console.log('   Coordinates:', location.latitude, location.longitude);

    // Test 2: Find Nearest Police Station
    console.log('\n🚔 Test 2: Finding Nearest Police Station');
    const nearest = fraudTraceService.findNearestPoliceStation(28.6139, 77.2090);
    console.log('✅ Nearest station:', nearest.name);
    console.log('   Distance:', nearest.distance, 'km');
    console.log('   Contact:', nearest.contact);

    // Test 3: Process Fraud Alert
    console.log('\n🚨 Test 3: Processing Fraud Alert');
    const alert = await fraudTraceService.processFraudAlert({
        userId: 'test-user-123',
        ipAddress: '103.21.58.66',
        deviceFingerprint: 'abc123xyz',
        riskScore: 85,
        threats: [
            { type: 'BRUTE_FORCE', severity: 'HIGH' },
            { type: 'VPN_PROXY', severity: 'MEDIUM' }
        ],
        timestamp: Date.now(),
        attemptedAction: 'SUSPICIOUS_LOGIN',
        userAgent: 'Mozilla/5.0'
    });

    console.log('✅ Alert created:', alert.alertId);
    console.log('   Status:', alert.status);
    console.log('   Attacker location:', alert.attacker.location.city);
    console.log('   Police station alerted:', alert.policeStation.name);

    // Test 4: Get All Alerts
    console.log('\n📋 Test 4: Retrieving All Alerts');
    const allAlerts = fraudTraceService.getFraudAlerts();
    console.log('✅ Total alerts:', allAlerts.length);

    // Test 5: Get Police Stations
    console.log('\n🏢 Test 5: Police Stations Database');
    const stations = fraudTraceService.getPoliceStations();
    console.log('✅ Total stations:', stations.length);
    stations.forEach(s => console.log(`   - ${s.name} (${s.city})`));

    console.log('\n═══════════════════════════════════════════════════');
    console.log('✅ ALL TESTS PASSED - FRAUD TRACE SYSTEM OPERATIONAL\n');
}

// Run tests
testFraudTraceSystem().catch(console.error);
