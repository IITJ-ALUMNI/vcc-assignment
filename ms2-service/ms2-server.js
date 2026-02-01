const express = require('express');
const os = require('os');
const app = express();
const PORT = 3001;

// Get server IP address
function getServerIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const net of interfaces[name]) {
            if (net.family === 'IPv4' && !net.internal) {
                return net.address;
            }
        }
    }
    return '127.0.0.1';
}

// Middleware
app.use(express.json());
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Routes
app.get('/', (req, res) => {
    const serverInfo = {
        service: 'MS2 - Server Information Service',
        description: 'Provides server details and system information',
        serverIP: getServerIP(),
        hostname: os.hostname(),
        platform: os.platform(),
        architecture: os.arch(),
        endpoints: [
            { method: 'GET', path: '/', description: 'This information page' },
            { method: 'GET', path: '/health', description: 'Health check' },
            { method: 'GET', path: '/info', description: 'Detailed server info' },
            { method: 'GET', path: '/system', description: 'System resources' },
            { method: 'GET', path: '/network', description: 'Network interfaces' },
            { method: 'GET', path: '/status', description: 'Current status' }
        ],
        exampleUsage: 'Access via: http://' + getServerIP() + ':' + PORT + '/info',
        timestamp: new Date().toISOString()
    };
    
    res.json(serverInfo);
});

app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'MS2',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

app.get('/info', (req, res) => {
    res.json({
        service: 'MS2 - Server Information Service',
        server: {
            ip: getServerIP(),
            hostname: os.hostname(),
            platform: os.platform() + ' ' + os.arch(),
            release: os.release(),
            type: os.type()
        },
        cpu: {
            cores: os.cpus().length,
            model: os.cpus()[0].model,
            speed: os.cpus()[0].speed + ' MHz'
        },
        memory: {
            total: (os.totalmem() / 1024 / 1024 / 1024).toFixed(2) + ' GB',
            free: (os.freemem() / 1024 / 1024 / 1024).toFixed(2) + ' GB'
        },
        node: {
            version: process.version,
            pid: process.pid,
            uptime: process.uptime() + ' seconds'
        }
    });
});

app.get('/system', (req, res) => {
    res.json({
        loadAverage: os.loadavg(),
        memoryUsage: {
            total: os.totalmem(),
            free: os.freemem(),
            used: os.totalmem() - os.freemem(),
            percentage: ((1 - os.freemem() / os.totalmem()) * 100).toFixed(2) + '%'
        },
        uptime: {
            system: os.uptime() + ' seconds',
            process: process.uptime() + ' seconds'
        },
        userInfo: os.userInfo()
    });
});

app.get('/network', (req, res) => {
    const interfaces = os.networkInterfaces();
    const networkInfo = {};
    
    Object.keys(interfaces).forEach(name => {
        networkInfo[name] = interfaces[name].map(net => ({
            address: net.address,
            netmask: net.netmask,
            family: net.family,
            mac: net.mac,
            internal: net.internal
        }));
    });
    
    res.json({
        hostname: os.hostname(),
        interfaces: networkInfo,
        primaryIP: getServerIP()
    });
});

app.get('/status', (req, res) => {
    res.json({
        status: 'online',
        service: 'MS2',
        serverTime: new Date().toISOString(),
        serverIP: getServerIP(),
        serverName: os.hostname(),
        responseTime: Date.now() - req.startTime + 'ms',
        activeConnections: req.socket.server._connections || 'N/A'
    });
});

// Error handling
app.use((req, res, next) => {
    res.status(404).json({
        error: 'Endpoint not found',
        service: 'MS2',
        availableEndpoints: [
            '/', '/health', '/info', '/system', '/network', '/status'
        ]
    });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        error: 'Internal server error',
        service: 'MS2',
        message: err.message
    });
});

// Start server
app.listen(PORT, () => {
    console.log('='.repeat(60));
    console.log('🚀 MS2 - Server Information Service');
    console.log('='.repeat(60));
    console.log(`📍 Local: http://localhost:${PORT}`);
    console.log(`🌐 Network: http://${getServerIP()}:${PORT}`);
    console.log(`📊 Endpoints:`);
    console.log(`   GET /         - Service information`);
    console.log(`   GET /health   - Health check`);
    console.log(`   GET /info     - Server details`);
    console.log(`   GET /system   - System resources`);
    console.log(`   GET /network  - Network interfaces`);
    console.log(`   GET /status   - Current status`);
    console.log('='.repeat(60));
});

// Store start time for each request
app.use((req, res, next) => {
    req.startTime = Date.now();
    next();
});
