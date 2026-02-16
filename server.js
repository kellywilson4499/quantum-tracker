const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Create data folder
if (!fs.existsSync('tracking_data')) {
    fs.mkdirSync('tracking_data');
}

// POST endpoint to receive data
app.post('/api/track', async (req, res) => {
    try {
        const data = req.body;
        data.serverIP = req.ip;
        data.receivedAt = new Date().toISOString();

        console.log(`\n📊 ═══════════════════════════════════════════`);
        console.log(`📍 New Tracking Data Received`);
        console.log(`═══════════════════════════════════════════`);
        console.log(`🌍 Location: ${data.network?.city}, ${data.network?.country}`);
        console.log(`🔌 IP Address: ${data.network?.ip}`);
        console.log(`🌐 Browser: ${data.browser?.name}`);
        console.log(`💻 Device: ${data.device?.platform}`);
        console.log(`⏰ Session ID: ${data.session?.id}`);
        console.log(`═══════════════════════════════════════════\n`);

        // Save to JSON file
        const fileName = `${data.session.id}.json`;
        const filePath = path.join(__dirname, 'tracking_data', fileName);
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

        res.json({
            success: true,
            message: 'Data received successfully',
            sessionId: data.session.id
        });

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET endpoint to view all data
app.get('/api/track', (req, res) => {
    try {
        const files = fs.readdirSync(path.join(__dirname, 'tracking_data'));
        const data = [];
        
        files.forEach(file => {
            const content = fs.readFileSync(path.join(__dirname, 'tracking_data', file), 'utf-8');
            data.push(JSON.parse(content));
        });

        res.json({
            success: true,
            count: data.length,
            data: data
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
const PORT = 3000;
// Serve static files
app.use(express.static(__dirname));

// Serve index.html on root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/success', (req, res) => {
    res.send('<h1>✓ Data received successfully!</h1>');
});
app.listen(PORT, () => {
    console.log(`\n╔══════════════════════════════════════════╗`);
    console.log(`║  🚀 Quantum Tracker Running              ║`);
    console.log(`║  📍 Port: ${PORT}                            ║`);
    console.log(`║  🌐 URL: http://localhost:${PORT}              ║`);
    console.log(`╚══════════════════════════════════════════╝\n`);
});