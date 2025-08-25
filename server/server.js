const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
require('dotenv').config();

const app = express();

// Configure CORS
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'], // Your frontend URLs
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Add request logging middleware
app.use((req, res, next) => {
  console.log(`📡 ${req.method} ${req.path} - ${new Date().toISOString()}`);
  next();
});

// Add error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Import routes
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const taskRoutes = require('./routes/tasks');
const bookingRoutes = require('./routes/bookings');
const providerRoutes = require('./routes/providers');
const locationRoutes = require('./routes/locations');
const messageRoutes = require('./routes/messages');
const reviewRoutes = require('./routes/reviews');
const categoriesRoutes = require('./routes/categoriesRoutes');
const rolesRoutes = require('./routes/roleRoutes');
const clientRoutes = require('./routes/clientRoutes');
const providerDashboardRoutes = require('./routes/providerRoutes');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/roles', rolesRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/client', clientRoutes);
app.use('/api/provider', providerDashboardRoutes);

app.get('/', (req, res) => {
    res.send('Handylink API Server - Ready!');
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});