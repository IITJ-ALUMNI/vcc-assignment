const express = require('express');
const axios = require('axios');
const os = require('os');
const app = express();
const PORT = 3000;

// Configuration
const SERVICES = {
    ms1: 'http://192.168.1.50:3001',
    ms2: 'http://192.168.1.51:3001'
};

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Helper function to make requests to services
async function callService(service, endpoint, method = 'GET', data = null) {
    try {
        const config = {
            method: method.toLowerCase(),
            url: `${SERVICES[service]}${endpoint}`,
            timeout: 5000
        };
        
        if (data && method !== 'GET') {
            config.data = data;
        }
        
        const response = await axios(config);
        return {
            success: true,
            data: response.data,
            status: response.status
        };
    } catch (error) {
        console.error(`Error calling ${service}:`, error.message);
        return {
            success: false,
            error: error.message,
            status: error.response?.status || 500
        };
    }
}

// HTML UI Routes
app.get('/', (req, res) => {
    const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Microservices Gateway</title>
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                color: #333;
                padding: 20px;
            }
            .container {
                max-width: 1200px;
                margin: 0 auto;
                background: white;
                border-radius: 20px;
                box-shadow: 0 20px 60px rgba(0,0,0,0.3);
                overflow: hidden;
            }
            header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 40px;
                text-align: center;
            }
            header h1 {
                font-size: 2.5em;
                margin-bottom: 10px;
            }
            header p {
                opacity: 0.9;
                font-size: 1.1em;
            }
            .content {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 30px;
                padding: 40px;
            }
            .service-card {
                background: #f8f9fa;
                border-radius: 15px;
                padding: 25px;
                box-shadow: 0 5px 15px rgba(0,0,0,0.1);
                transition: transform 0.3s, box-shadow 0.3s;
            }
            .service-card:hover {
                transform: translateY(-5px);
                box-shadow: 0 10px 25px rgba(0,0,0,0.15);
            }
            .service-card h2 {
                color: #667eea;
                margin-bottom: 15px;
                padding-bottom: 10px;
                border-bottom: 2px solid #e9ecef;
            }
            .endpoint {
                background: white;
                border-radius: 8px;
                padding: 12px;
                margin-bottom: 10px;
                border-left: 4px solid #667eea;
            }
            .endpoint .method {
                display: inline-block;
                background: #667eea;
                color: white;
                padding: 4px 8px;
                border-radius: 4px;
                font-size: 0.8em;
                font-weight: bold;
                margin-right: 10px;
            }
            .endpoint .path {
                color: #495057;
                font-family: monospace;
            }
            .actions {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 15px;
                margin-top: 20px;
            }
            .btn {
                display: inline-block;
                padding: 12px 24px;
                background: #667eea;
                color: white;
                text-decoration: none;
                border-radius: 8px;
                text-align: center;
                font-weight: bold;
                transition: all 0.3s;
                border: none;
                cursor: pointer;
                font-size: 1em;
            }
            .btn:hover {
                background: #5a67d8;
                transform: translateY(-2px);
            }
            .btn-secondary {
                background: #6c757d;
            }
            .btn-secondary:hover {
                background: #545b62;
            }
            .gateway-info {
                grid-column: 1 / -1;
                background: #e9ecef;
                border-radius: 15px;
                padding: 25px;
                margin-top: 20px;
            }
            .response-area {
                grid-column: 1 / -1;
                background: #f8f9fa;
                border-radius: 15px;
                padding: 25px;
                margin-top: 20px;
                display: none;
            }
            .response-area.active {
                display: block;
                animation: fadeIn 0.5s;
            }
            .response-content {
                background: white;
                border-radius: 8px;
                padding: 15px;
                margin-top: 15px;
                max-height: 400px;
                overflow-y: auto;
                font-family: monospace;
                font-size: 0.9em;
                white-space: pre-wrap;
            }
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
            }
            footer {
                text-align: center;
                padding: 20px;
                color: #6c757d;
                border-top: 1px solid #e9ecef;
                margin-top: 20px;
            }
            .status-indicator {
                display: inline-block;
                width: 10px;
                height: 10px;
                border-radius: 50%;
                margin-right: 5px;
            }
            .status-online { background: #28a745; }
            .status-offline { background: #dc3545; }
            .loading {
                text-align: center;
                padding: 20px;
                color: #6c757d;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <header>
                <h1>🚀 Microservices Gateway</h1>
                <p>Central access point for all microservices</p>
                <p style="margin-top: 10px; font-size: 0.9em;">
                    Gateway Server: ${os.hostname()} | ${req.ip} | Port: ${PORT}
                </p>
            </header>
            
            <div class="content">
                <!-- MS1 Card -->
                <div class="service-card">
                    <h2>📊 MS1 - Server Information Service</h2>
                    <p>Get detailed server and system information MS1</p>
                    
                    <div class="endpoint">
                        <span class="method">GET</span>
                        <span class="path">/ms1/info</span>
                    </div>
                    <div class="endpoint">
                        <span class="method">GET</span>
                        <span class="path">/ms1/system</span>
                    </div>
                    <div class="endpoint">
                        <span class="method">GET</span>
                        <span class="path">/ms1/network</span>
                    </div>
                    
                    <div class="actions">
                        <button class="btn" onclick="callMS1('info')">Get Server Info</button>
                        <button class="btn" onclick="callMS1('system')">Get System Info</button>
                        <button class="btn" onclick="callMS1('network')">Get Network Info</button>
                        <button class="btn" onclick="callMS1('health')">Check Health</button>
                    </div>
                </div>
                
                <!-- MS2 Card -->
                <div class="service-card">
                    <h2>📊 MS2 - Server Information Service</h2>
                    <p>Get detailed server and system information from MS2</p>
                    
                    
                    <div class="endpoint">
                        <span class="method">GET</span>
                        <span class="path">/ms2/info</span>
                    </div>
                    <div class="endpoint">
                        <span class="method">POST</span>
                        <span class="path">/ms2/system</span>
                    </div>
                    <div class="endpoint">
                        <span class="method">GET</span>
                        <span class="path">/ms2/network</span>
                    </div>
                    
                    <div class="actions">
                        <button class="btn" onclick="callMS2('info')">Get Server Info</button>
                        <button class="btn" onclick="callMS2('system')">Get System Info</button>
                        <button class="btn" onclick="callMS2('network')">Get Network Info</button>
                        <button class="btn" onclick="callMS2('health')">Check Health</button>
                        </div>
		     <!--<div class="action">
			"<button class="btn" onclick="callMS2('data')">Get All Data</button>
                        <button class="btn" onclick="addSampleData()">Add Sample Data</button>
                        <button class="btn" onclick="callMS2('process?numbers=1,2,3,4,5')">Process Numbers</button>
                        <button class="btn" onclick="callMS2('stats')">Get Statistics</button>
                    </div>-->
                </div>
                
                <!-- Gateway Info -->
                <div class="gateway-info">
                    <h2>🔗 Gateway Information</h2>
                    <p>Connected Services:</p>
                    <div id="services-status" class="loading">Checking service status...</div>
                    
                    <div style="margin-top: 20px;">
                        <button class="btn" onclick="checkAllServices()">Refresh Status</button>
                        <button class="btn btn-secondary" onclick="showAllEndpoints()">View All Endpoints</button>
                    </div>
                </div>
                
                <!-- Response Area -->
                <div id="response-area" class="response-area">
                    <h2>📄 Response</h2>
                    <div id="response-content" class="response-content">Select an action to see results...</div>
                    <button class="btn btn-secondary" onclick="clearResponse()" style="margin-top: 15px;">Clear Response</button>
                </div>
            </div>
            
            <footer>
                <p>Microservices Gateway</p>
                <p>Microservices Gateway I have access to both the MS1 and MS2 </p>
            </footer>
        </div>
        
        <script>
            function showResponse(data) {
                const responseArea = document.getElementById('response-area');
                const responseContent = document.getElementById('response-content');
                
                responseContent.textContent = JSON.stringify(data, null, 2);
                responseArea.classList.add('active');
                responseArea.scrollIntoView({ behavior: 'smooth' });
            }
            
            function showError(error) {
                showResponse({ error: error, timestamp: new Date().toISOString() });
            }
            
            function clearResponse() {
                document.getElementById('response-area').classList.remove('active');
            }
            
            async function callMS1(endpoint) {
                try {
                    const response = await fetch('/ms1/' + endpoint);
                    const data = await response.json();
                    showResponse(data);
                } catch (error) {
                    showError('Failed to call MS1: ' + error.message);
                }
            }
            
            async function callMS2(endpoint) {
                try {
                    const response = await fetch('/ms2/' + endpoint);
                    const data = await response.json();
                    showResponse(data);
                } catch (error) {
                    showError('Failed to call MS2: ' + error.message);
                }
            }
            
            async function addSampleData() {
                try {
                    const response = await fetch('/ms2/data', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            content: 'Sample data from Gateway UI',
                            type: 'sample'
                        })
                    });
                    const data = await response.json();
                    showResponse(data);
                } catch (error) {
                    showError('Failed to add data: ' + error.message);
                }
            }
            
            async function checkAllServices() {
                const statusDiv = document.getElementById('services-status');
                statusDiv.innerHTML = '<div class="loading">Checking services...</div>';
                
                try {
                    const [ms1Health, ms2Health] = await Promise.allSettled([
                        fetch('/ms1/health'),
                        fetch('/ms2/health')
                    ]);
                    
                    let html = '';
                    
                    if (ms1Health.status === 'fulfilled' && ms1Health.value.ok) {
                        html += \`
                            <div style="margin-bottom: 10px;">
                                <span class="status-indicator status-online"></span>
                                <strong>MS1</strong> (192.168.1.50:3001) - Online
                            </div>
                        \`;
                    } else {
                        html += \`
                            <div style="margin-bottom: 10px;">
                                <span class="status-indicator status-offline"></span>
                                <strong>MS1</strong> (192.168.1.50:3001) - Offline
                            </div>
                        \`;
                    }
                    
                    if (ms2Health.status === 'fulfilled' && ms2Health.value.ok) {
                        html += \`
                            <div>
                                <span class="status-indicator status-online"></span>
                                <strong>MS2</strong> (192.168.1.51:3001) - Online
                            </div>
                        \`;
                    } else {
                        html += \`
                            <div>
                                <span class="status-indicator status-offline"></span>
                                <strong>MS2</strong> (192.168.1.51:3001) - Offline
                            </div>
                        \`;
                    }
                    
                    statusDiv.innerHTML = html;
                } catch (error) {
                    statusDiv.innerHTML = 'Error checking services: ' + error.message;
                }
            }
            
            function showAllEndpoints() {
                const endpoints = {
                    "MS1 Endpoints": [
                        "GET /ms1/ - Service information",
                        "GET /ms1/health - Health check",
                        "GET /ms1/info - Server details",
                        "GET /ms1/system - System resources",
                        "GET /ms1/network - Network interfaces",
                        "GET /ms1/status - Current status"
                    ],
                    "MS2 Endpoints": [
                        "GET /ms2/ - Service information",
                        "GET /ms2/health - Health check",
                        "GET /ms2/info - Server details",
                        "GET /ms2/system - System resources",
                        "GET /ms2/network - Network interfaces",
                        "GET /ms2/status - Current status"
                    ]
                };
                
                showResponse(endpoints);
            }
            
            // Initialize
            document.addEventListener('DOMContentLoaded', function() {
                checkAllServices();
            });
        </script>
    </body>
    </html>
    `;
    
    res.send(html);
});

// API Gateway Routes
app.get('/ms1/*', async (req, res) => {
    const endpoint = req.params[0] || '';
    const result = await callService('ms1', '/' + endpoint, req.method, req.body);
    
    if (result.success) {
        res.status(result.status).json(result.data);
    } else {
        res.status(result.status).json({
            error: result.error,
            service: 'MS1',
            gateway: os.hostname()
        });
    }
});

app.get('/ms2/*', async (req, res) => {
    const endpoint = req.params[0] || '';
    const result = await callService('ms2', '/' + endpoint, req.method, req.body);
    
    if (result.success) {
        res.status(result.status).json(result.data);
    } else {
        res.status(result.status).json({
            error: result.error,
            service: 'MS2',
            gateway: os.hostname()
        });
    }
});

app.post('/ms2/*', async (req, res) => {
    const endpoint = req.params[0] || '';
    const result = await callService('ms2', '/' + endpoint, 'POST', req.body);
    
    if (result.success) {
        res.status(result.status).json(result.data);
    } else {
        res.status(result.status).json({
            error: result.error,
            service: 'MS2',
            gateway: os.hostname()
        });
    }
});

// Gateway information endpoint
app.get('/gateway/info', (req, res) => {
    res.json({
        service: 'MS3 - API Gateway',
        description: 'Routes requests to appropriate microservices',
        server: {
            ip: req.ip,
            hostname: os.hostname(),
            platform: os.platform(),
            port: PORT
        },
        connectedServices: SERVICES,
        endpoints: {
            ms1: 'http://' + req.get('host') + '/ms1/*',
            ms2: 'http://' + req.get('host') + '/ms2/*',
            ui: 'http://' + req.get('host') + '/'
        },
        timestamp: new Date().toISOString()
    });
});

// Health check that checks all services
app.get('/health', async (req, res) => {
    const servicesStatus = {};
    
    for (const [name, url] of Object.entries(SERVICES)) {
        try {
            const response = await axios.get(url + '/health', { timeout: 3000 });
            servicesStatus[name] = {
                status: 'healthy',
                data: response.data
            };
        } catch (error) {
            servicesStatus[name] = {
                status: 'unhealthy',
                error: error.message
            };
        }
    }
    
    const allHealthy = Object.values(servicesStatus).every(s => s.status === 'healthy');
    
    res.status(allHealthy ? 200 : 503).json({
        gateway: {
            status: 'healthy',
            server: os.hostname(),
            uptime: process.uptime()
        },
        services: servicesStatus,
        timestamp: new Date().toISOString()
    });
});

// Error handling
app.use((req, res, next) => {
    res.status(404).json({
        error: 'Endpoint not found',
        gateway: os.hostname(),
        availableEndpoints: [
            'GET / - HTML Dashboard',
            'GET /health - Health check',
            'GET /gateway/info - Gateway information',
            'GET /ms1/* - MS1 endpoints',
            'GET|POST /ms2/* - MS2 endpoints'
        ]
    });
});

// Start server
app.listen(PORT, () => {
    console.log('='.repeat(60));
    console.log('🚀 MS3 - API Gateway with Web Interface');
    console.log('='.repeat(60));
    console.log(`📍 Dashboard: http://localhost:${PORT}`);
    console.log(`📊 Connected Services:`);
    console.log(`   MS1: ${SERVICES.ms1}`);
    console.log(`   MS2: ${SERVICES.ms2}`);
    console.log(`🔗 Gateway Routes:`);
    console.log(`   /ms1/* → MS1 Server Info Service`);
    console.log(`   /ms2/* → MS2 Serever info Service`)});
