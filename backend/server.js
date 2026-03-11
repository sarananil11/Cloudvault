/**
 * CloudVault Safe — Express Server Entry Point
 * Sets up middleware, routes, and connects to MongoDB
 */
require("dotenv").config({ path: "./.env" });
// Force nodemon restart for Gmail settings

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const fileRoutes = require('./routes/files');
const folderRoutes = require('./routes/folders');
const paymentRoutes = require('./routes/payments');
const errorHandler = require('./middleware/errorHandler');
const { generalLimiter } = require('./middleware/rateLimiter');

const http = require('http');
const { Server } = require('socket.io');

// Load environment variables


// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});

app.set('io', io);

io.on('connection', (socket) => {
  socket.on('join_resource', (userId) => {
    socket.join(userId);
  });
});

// ─── Middleware ────────────────────────────────────────────────────────────────

// Enable CORS for the React frontend
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// Parse incoming JSON bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HTTP request logger (development only)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Apply general rate limiting to all API routes
app.use('/api', generalLimiter);

// ─── Routes ───────────────────────────────────────────────────────────────────

app.use('/api/auth', authRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/folders', folderRoutes);
app.use('/api/payments', paymentRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CloudVault Safe API is running' });
});

// ─── Error Handler ─────────────────────────────────────────────────────────────

// Must be after all routes
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 CloudVault Safe server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
