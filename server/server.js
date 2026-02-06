const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const adminRoutes = require('./routes/adminRoutes');

// ============================================
// STEP 1: Load and Validate Environment Variables
// ============================================
dotenv.config();

const requiredEnvVars = ['MONGODB_URI', 'JWT_SECRET', 'PORT'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
    console.error('❌ FATAL: Missing required environment variables:');
    missingVars.forEach(varName => console.error(`   - ${varName}`));
    console.error('\nPlease check your .env file and ensure all required variables are set.');
    process.exit(1);
}

// Validate MongoDB URI format
if (!process.env.MONGODB_URI.startsWith('mongodb://') && !process.env.MONGODB_URI.startsWith('mongodb+srv://')) {
    console.error('❌ FATAL: Invalid MONGODB_URI format. Must start with mongodb:// or mongodb+srv://');
    process.exit(1);
}

// Extract database name from URI for validation
const dbNameMatch = process.env.MONGODB_URI.match(/\/([^/?]+)(\?|$)/);
const dbName = dbNameMatch ? dbNameMatch[1] : null;

if (!dbName || dbName === 'test') {
    console.error('❌ WARNING: Database name is missing or set to "test"');
    console.error('   This may cause data to be stored in the wrong database!');
    console.error(`   Current URI: ${process.env.MONGODB_URI}`);
    if (process.env.NODE_ENV === 'production') {
        process.exit(1);
    }
}

console.log('✅ Environment variables validated');
console.log(`   Database: ${dbName}`);
console.log(`   Port: ${process.env.PORT}`);
console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// STEP 2: MongoDB Connection Setup (BEFORE Express middleware)
// ============================================
let isDbConnected = false;
let dbConnectionAttempts = 0;
const MAX_DB_RETRIES = 3;

const connectDB = async () => {
    try {
        dbConnectionAttempts++;
        console.log(`\n🔄 Attempting MongoDB connection (attempt ${dbConnectionAttempts}/${MAX_DB_RETRIES})...`);
        
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000,
            socketTimeoutMS: 45000,
            maxPoolSize: 10,
            minPoolSize: 2,
        });
        
        isDbConnected = true;
        console.log('='.repeat(60));
        console.log('✅ MongoDB Connected Successfully!');
        console.log(`   Host: ${conn.connection.host}`);
        console.log(`   Database: ${conn.connection.name}`);
        console.log(`   Ready State: ${conn.connection.readyState} (1 = connected)`);
        console.log('='.repeat(60));
        
        // Verify it's the correct database
        if (conn.connection.name !== dbName && dbName !== 'test') {
            console.warn(`⚠️  WARNING: Connected to "${conn.connection.name}" but expected "${dbName}"`);
        }
        
        return conn;
        
    } catch (error) {
        isDbConnected = false;
        console.error('='.repeat(60));
        console.error('❌ MongoDB Connection Failed!');
        console.error(`   Error: ${error.message}`);
        console.error(`   Attempt: ${dbConnectionAttempts}/${MAX_DB_RETRIES}`);
        console.error('='.repeat(60));
        
        // Retry logic
        if (dbConnectionAttempts < MAX_DB_RETRIES) {
            const retryDelay = dbConnectionAttempts * 2000; // Exponential backoff
            console.log(`⏳ Retrying in ${retryDelay / 1000} seconds...\n`);
            await new Promise(resolve => setTimeout(resolve, retryDelay));
            return connectDB();
        } else {
            console.error('⚠️  Maximum retry attempts reached. Starting server without database.');
            console.error('   The server will run with limited functionality.');
            console.error('   Please check:');
            console.error('   1. MongoDB Atlas is accessible');
            console.error('   2. Your IP is whitelisted');
            console.error('   3. Credentials are correct');
            console.error('   4. Network connection is stable');
            return null; // Return null instead of throwing
        }
    }
};

// MongoDB connection event handlers
mongoose.connection.on('connected', () => {
    isDbConnected = true;
    console.log('📡 MongoDB connection established');
});

mongoose.connection.on('error', (err) => {
    isDbConnected = false;
    console.error('❌ MongoDB connection error:', err.message);
});

mongoose.connection.on('disconnected', () => {
    isDbConnected = false;
    console.warn('⚠️  MongoDB disconnected! Attempting to reconnect...');
});

mongoose.connection.on('reconnected', () => {
    isDbConnected = true;
    console.log('✅ MongoDB reconnected successfully');
});

// ============================================
// STEP 3: Express Middleware (AFTER DB connection will be verified)
// ============================================
app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (origin.match(/^http:\/\/localhost:\d+$/)) {
            return callback(null, true);
        }
        const allowedOrigins = process.env.CLIENT_URL ? [process.env.CLIENT_URL] : [];
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 200
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging with timestamp
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
    next();
});

// ============================================
// STEP 4: Health Check Endpoint (MUST be first route)
// ============================================
app.get('/health', (req, res) => {
    const dbStatus = mongoose.connection.readyState;
    const statusMap = {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting'
    };
    
    const health = {
        status: isDbConnected && dbStatus === 1 ? 'healthy' : 'unhealthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        database: {
            status: statusMap[dbStatus],
            name: mongoose.connection.name || 'not-connected',
            host: mongoose.connection.host || 'not-connected',
            isConnected: isDbConnected
        },
        environment: process.env.NODE_ENV || 'development',
        version: '1.0.0'
    };
    
    const httpStatus = (isDbConnected && dbStatus === 1) ? 200 : 503;
    res.status(httpStatus).json(health);
});

// Quick ping endpoint for frontend health checks
app.get('/api/ping', (req, res) => {
    res.json({ 
        alive: true, 
        dbConnected: isDbConnected,
        timestamp: Date.now() 
    });
});

// ============================================
// STEP 6: API Routes
// ============================================
console.log('\n📋 Registering API routes...');

// Register API routes (controllers will handle DB availability)
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', reviewRoutes);

console.log('✅ All routes registered\n');

// Root endpoint
app.get('/', (req, res) => {
    res.json({ 
        message: 'ToySports API',
        version: '1.0.0',
        status: 'running',
        database: isDbConnected ? 'connected' : 'disconnected',
        endpoints: {
            health: '/health',
            ping: '/api/ping',
            auth: '/api/auth/*',
            products: '/api/products/*',
            orders: '/api/orders/*',
            admin: '/api/admin/*'
        }
    });
});

// ============================================
// STEP 7: Error Handling
// ============================================

// 404 Handler
app.use((req, res) => {
    res.status(404).json({ 
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
        availableEndpoints: '/health, /api/ping, /api/*'
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('\n❌ Error Handler Caught:');
    console.error('   Path:', req.originalUrl);
    console.error('   Method:', req.method);
    console.error('   Error:', err.message);
    console.error('   Stack:', err.stack);
    
    const status = err.status || err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    
    res.status(status).json({
        success: false,
        message: message,
        ...(process.env.NODE_ENV === 'development' && {
            error: {
                stack: err.stack,
                details: err
            }
        })
    });
});

// ============================================
// STEP 8: Graceful Shutdown Handlers
// ============================================
const gracefulShutdown = async (signal) => {
    console.log(`\n${signal} received. Starting graceful shutdown...`);
    
    try {
        await mongoose.connection.close();
        console.log('✅ MongoDB connection closed');
        console.log('👋 Server shut down gracefully');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
    }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Uncaught Exception Handler
process.on('uncaughtException', (error) => {
    console.error('❌ UNCAUGHT EXCEPTION! Shutting down...');
    console.error('   Error:', error.message);
    console.error('   Stack:', error.stack);
    process.exit(1);
});

// Unhandled Promise Rejection Handler
process.on('unhandledRejection', (error) => {
    console.error('❌ UNHANDLED REJECTION! Shutting down...');
    console.error('   Error:', error);
    process.exit(1);
});

// ============================================
// STEP 9: Server Startup (Start even if DB connection fails)
// ============================================
const startServer = async () => {
    try {
        console.log('\n🚀 Starting ToySports Server...');
        console.log('='.repeat(60));
        
        // Try to connect to DB but don't fail if it doesn't work
        await connectDB();
        
        // Start listening regardless of DB status (in development mode)
        const server = app.listen(PORT, () => {
            console.log('\n🎉 SERVER READY!');
            console.log('='.repeat(60));
            console.log(`✅ Server running on port ${PORT}`);
            console.log(`✅ Environment: ${process.env.NODE_ENV || 'development'}`);
            if (isDbConnected) {
                console.log(`✅ Database: Connected to "${mongoose.connection.name}"`);
            } else {
                console.log(`⚠️  Database: Not connected (running with limited functionality)`);
            }
            console.log(`✅ Health Check: http://localhost:${PORT}/health`);
            console.log(`✅ API Base: http://localhost:${PORT}/api`);
            console.log('='.repeat(60));
            console.log('🟢 Server is ready to accept requests\n');
        });

        // Server error handler
        server.on('error', (error) => {
            if (error.code === 'EADDRINUSE') {
                console.error(`❌ Port ${PORT} is already in use`);
                process.exit(1);
            } else {
                console.error('❌ Server error:', error);
                process.exit(1);
            }
        });
        
    } catch (error) {
        console.error('\n💥 FATAL: Cannot start server!');
        console.error('   Reason:', error.message);
        console.error('\n❌ Server startup aborted. Fix the errors above and restart.\n');
        process.exit(1);
    }
};

// Start the server
startServer();