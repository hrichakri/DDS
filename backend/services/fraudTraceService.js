// Fraud Trace & Police Alert Service
const axios = require('axios');

class FraudTraceService {
    constructor() {
        this.policeStations = this.loadPoliceStations();
        this.fraudAlerts = [];
    }

    // Police stations database with coordinates
    loadPoliceStations() {
        return [
            { name: "Delhi Cyber Crime Cell", city: "Delhi", lat: 28.6139, lng: 77.2090, contact: "+91-11-23469526" },
            { name: "Mumbai Cyber Police", city: "Mumbai", lat: 19.0760, lng: 72.8777, contact: "+91-22-22633333" },
            { name: "Bangalore Cyber Crime", city: "Bangalore", lat: 12.9716, lng: 77.5946, contact: "+91-80-22943225" },
            { name: "Hyderabad Cyber Cell", city: "Hyderabad", lat: 17.3850, lng: 78.4867, contact: "+91-40-27853508" },
            { name: "Chennai Cyber Crime", city: "Chennai", lat: 13.0827, lng: 80.2707, contact: "+91-44-23452348" },
            { name: "Kolkata Cyber Police", city: "Kolkata", lat: 22.5726, lng: 88.3639, contact: "+91-33-22143526" },
            { name: "Pune Cyber Crime Cell", city: "Pune", lat: 18.5204, lng: 73.8567, contact: "+91-20-26122880" }
        ];
    }

    // Trace attacker IP and get location
    async traceAttackerIP(ipAddress) {
        try {
            // Use ipapi.co for geolocation (free tier)
            const response = await axios.get(`https://ipapi.co/${ipAddress}/json/`, { timeout: 5000 });
            
            return {
                ip: ipAddress,
                city: response.data.city || 'Unknown',
                region: response.data.region || 'Unknown',
                country: response.data.country_name || 'Unknown',
                latitude: response.data.latitude || 0,
                longitude: response.data.longitude || 0,
                isp: response.data.org || 'Unknown',
                timezone: response.data.timezone || 'Unknown'
            };
        } catch (error) {
            // Fallback to mock data for demo
            return {
                ip: ipAddress,
                city: 'Delhi',
                region: 'Delhi',
                country: 'India',
                latitude: 28.6139,
                longitude: 77.2090,
                isp: 'Unknown ISP',
                timezone: 'Asia/Kolkata'
            };
        }
    }

    // Find nearest police station using Haversine formula
    findNearestPoliceStation(latitude, longitude) {
        let nearest = null;
        let minDistance = Infinity;

        this.policeStations.forEach(station => {
            const distance = this.calculateHaversineDistance(
                latitude, longitude,
                station.lat, station.lng
            );

            if (distance < minDistance) {
                minDistance = distance;
                nearest = { ...station, distance: Math.round(distance) };
            }
        });

        return nearest;
    }

    // Haversine distance formula (km)
    calculateHaversineDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth radius in km
        const dLat = this.toRad(lat2 - lat1);
        const dLon = this.toRad(lon2 - lon1);
        
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
                  Math.sin(dLon / 2) * Math.sin(dLon / 2);
        
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    toRad(degrees) {
        return degrees * (Math.PI / 180);
    }

    // Process fraud detection and alert
    async processFraudAlert(fraudData) {
        const {
            userId,
            ipAddress,
            deviceFingerprint,
            riskScore,
            threats,
            timestamp,
            attemptedAction
        } = fraudData;

        // Trace attacker location
        const attackerLocation = await this.traceAttackerIP(ipAddress);

        // Find nearest police station
        const nearestStation = this.findNearestPoliceStation(
            attackerLocation.latitude,
            attackerLocation.longitude
        );

        // Create alert packet
        const alert = {
            alertId: `FRAUD-${Date.now()}`,
            timestamp: timestamp || Date.now(),
            userId,
            attacker: {
                ip: ipAddress,
                location: attackerLocation,
                deviceFingerprint,
                isp: attackerLocation.isp
            },
            threat: {
                riskScore,
                threats,
                attemptedAction
            },
            policeStation: nearestStation,
            status: 'PENDING',
            forensicData: this.collectForensicData(fraudData)
        };

        // Store alert
        this.fraudAlerts.push(alert);

        // Dispatch alert (demo mode - console only)
        await this.dispatchAlert(alert);

        return alert;
    }

    // Collect forensic evidence
    collectForensicData(fraudData) {
        return {
            timestamp: new Date().toISOString(),
            ipAddress: fraudData.ipAddress,
            deviceFingerprint: fraudData.deviceFingerprint,
            userAgent: fraudData.userAgent || 'Unknown',
            attemptedAction: fraudData.attemptedAction,
            riskScore: fraudData.riskScore,
            threats: fraudData.threats,
            sessionData: fraudData.sessionData || {}
        };
    }

    // Dispatch alert to authorities (demo mode)
    async dispatchAlert(alert) {
        console.log('\n🚨 FRAUD ALERT DISPATCHED 🚨');
        console.log('═══════════════════════════════════════');
        console.log(`Alert ID: ${alert.alertId}`);
        console.log(`Attacker IP: ${alert.attacker.ip}`);
        console.log(`Location: ${alert.attacker.location.city}, ${alert.attacker.location.region}`);
        console.log(`ISP: ${alert.attacker.isp}`);
        console.log(`Risk Score: ${alert.threat.riskScore}/100`);
        console.log(`Nearest Station: ${alert.policeStation.name}`);
        console.log(`Distance: ${alert.policeStation.distance} km`);
        console.log(`Contact: ${alert.policeStation.contact}`);
        console.log('═══════════════════════════════════════\n');

        // In production, send via email/SMS/API
        return true;
    }

    // Get all fraud alerts
    getFraudAlerts(userId = null) {
        if (userId) {
            return this.fraudAlerts.filter(alert => alert.userId === userId);
        }
        return this.fraudAlerts;
    }

    // Get police stations list
    getPoliceStations() {
        return this.policeStations;
    }
}

module.exports = new FraudTraceService();
