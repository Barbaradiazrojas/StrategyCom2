// Backend/index.js
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { initializeDatabase } = require('./utils/database');

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';
const allowedOrigins = [
  process.env.FRONTEND_URL,
  ...(isProduction ? [] : ['http://localhost:3000', 'http://127.0.0.1:3000'])
].filter(Boolean).map((origin) => new URL(origin).origin);

if (process.env.TRUST_PROXY) {
  const trustedProxyHops = process.env.TRUST_PROXY === 'true' ? 1 : Number(process.env.TRUST_PROXY);
  if (!Number.isInteger(trustedProxyHops) || trustedProxyHops < 0) {
    throw new Error('TRUST_PROXY debe indicar un número entero de saltos de proxy');
  }
  app.set('trust proxy', trustedProxyHops);
}

// Middleware básico
app.use(cors({
  origin: (origin, callback) => {
    callback(null, !origin || allowedOrigins.includes(origin));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

app.use('/api', (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (origin && allowedOrigins.includes(origin)) return next();
  if (!isProduction && !origin) return next();
  return res.status(403).json({ error: 'Origen no permitido' });
});

app.use('/api/ai', express.json({ limit: '40kb' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Logging básico
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'StrategyCom Backend funcionando correctamente',
    aiConfigured: Boolean(process.env.ANTHROPIC_API_KEY?.trim()),
    aiModel: process.env.ANTHROPIC_MODEL?.trim() || 'claude-sonnet-5-5'
  });
});

// Rutas de prueba
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'API funcionando correctamente',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/business-plans', require('./routes/businessPlans'));
app.use('/api/strategic', require('./routes/strategic'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/account-data', require('./routes/accountData'));

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Endpoint no encontrado',
    path: req.originalUrl,
    method: req.method,
    availableEndpoints: [
      'GET /health',
      'GET /api/test',
      'GET /api/users/me',
      'GET /api/business-plans',
      'POST /api/business-plans',
      'POST /api/ai/analysis',
      'GET /api/strategic/progress/:businessPlanId',
      'POST /api/strategic/problem-analysis',
      'GET /api/account-data'
    ]
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('❌ Server Error:', error.message);
  
  res.status(error.status || 500).json({
    error: error.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

async function startServer() {
  await initializeDatabase();
  return app.listen(PORT, () => {
    console.log('\n🚀 StrategyCom Backend Server');
    console.log(`📍 Running on: http://localhost:${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🎯 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
    console.log(`📋 Health check: http://localhost:${PORT}/health`);
    console.log(`🧪 Test endpoint: http://localhost:${PORT}/api/test`);
    console.log('✅ Server is ready!\n');
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Backend startup failed:', error.message);
    process.exitCode = 1;
  });
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n🛑 SIGINT received, shutting down gracefully');
  process.exit(0);
});

module.exports = app;
module.exports.startServer = startServer;