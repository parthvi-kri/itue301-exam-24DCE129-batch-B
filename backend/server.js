import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import requestLogger from './middleware/requestLogger.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import doctorRoutes from './routes/doctors.js';
import appointmentRoutes from './routes/appointments.js';
import './listeners/reminderListener.js'; // registers the listener once

if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
  console.error('JWT_SECRET or MONGO_URI is missing in backend/.env');
  process.exit(1);
}

const app = express();

// Order matters: logger first, 404 and error handler last
app.use(requestLogger);
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);

app.use(notFound);
app.use(errorHandler);

await mongoose.connect(process.env.MONGO_URI);
console.log('MongoDB connected');

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));
