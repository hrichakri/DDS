// Fraud Trace & Police Alert Routes
const express = require('express');
const router = express.Router();
const fraudTraceService = require('../services/fraudTraceService');
const authMiddleware = require('../middleware/authMiddleware');

// Trace fraud attempt and alert police
router.post('/trace-fraud', authMiddleware, async (req, res) => {
    try {
        const alert = await fraudTraceService.processFraudAlert(req.body);

        res.json({
            success: true,
            message: 'Fraud traced and authorities alerted',
            alert: {
                alertId: alert.alertId,
                attackerLocation: alert.attacker.location,
                nearestStation: alert.policeStation,
                status: alert.status
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Fraud trace failed',
            error: error.message
        });
    }
});

// Get fraud alerts for user
router.get('/alerts', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const alerts = fraudTraceService.getFraudAlerts(userId);

        res.json({
            success: true,
            alerts
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch alerts',
            error: error.message
        });
    }
});

// Get all fraud alerts (admin)
router.get('/all-alerts', authMiddleware, async (req, res) => {
    try {
        const alerts = fraudTraceService.getFraudAlerts();

        res.json({
            success: true,
            count: alerts.length,
            alerts
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch alerts',
            error: error.message
        });
    }
});

// Get police stations list
router.get('/police-stations', authMiddleware, async (req, res) => {
    try {
        const stations = fraudTraceService.getPoliceStations();

        res.json({
            success: true,
            stations
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch police stations',
            error: error.message
        });
    }
});

// Trace IP location (utility endpoint)
router.post('/trace-ip', authMiddleware, async (req, res) => {
    try {
        const { ipAddress } = req.body;
        const location = await fraudTraceService.traceAttackerIP(ipAddress);

        res.json({
            success: true,
            location
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'IP trace failed',
            error: error.message
        });
    }
});

module.exports = router;
