import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { seedDatabase } from './utils/seeder.js';

import authRoutes from './routes/authRoutes.js';
import trainerRoutes from './routes/trainerRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable Cross-Origin Resource Sharing
app.use(cors());

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Global Custom Request Logger (Task 3 requirement)
app.use(requestLogger);

// Health check route
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    system: 'FitZone Gym & Class Booking System API',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Mount REST API Routes under /api/v1/
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/trainers', trainerRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/admin', adminRoutes);

// 404 Handler for undefined API routes
app.use('*', (req, res, next) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    message: `Endpoint '${req.originalUrl}' does not exist on this server.`
  });
});

// Global Error Handler Middleware (Task 3 & Task 5 requirement)
app.use(errorHandler);

// Start server and connect to MongoDB
export const startServer = async () => {
  try {
    const conn = await connectDB();
    if (conn) {
      await seedDatabase();
    }

    const server = app.listen(PORT, () => {
      console.log(`\n=======================================================`);
      console.log(`  FitZone API Server running on http://localhost:${PORT}`);
      console.log(`  Mode: ${process.env.NODE_ENV || 'development'}`);
      console.log(`  REST Root: http://localhost:${PORT}/api/v1/`);
      console.log(`=======================================================\n`);
    });

    return server;
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

// Auto-start when executed directly
if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  startServer();
}

export default app;
