import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Doctor from './models/Doctor.js';

await mongoose.connect(process.env.MONGO_URI);

const doctors = [
  { _id: 'd00000000000000000000001', name: 'Dr. Asha Mehta', specialization: 'General Physician', consultationFee: 500 },
  { _id: 'd00000000000000000000002', name: 'Dr. Rohan Shah', specialization: 'Dermatologist', consultationFee: 800 },
  { _id: 'd00000000000000000000003', name: 'Dr. Neha Patel', specialization: 'Cardiologist', consultationFee: 1200, isAvailable: false },
];
const password = await bcrypt.hash('123456', 10);
const users = [
  { name: 'Demo Patient', email: 'patient@medislot.com', password, role: 'patient' },
  { name: 'Demo Doctor', email: 'doctor@medislot.com', password, role: 'doctor' },
];

// upsert: running the seed twice does not create duplicates
for (const d of doctors) await Doctor.findByIdAndUpdate(d._id, d, { upsert: true, runValidators: true });
for (const u of users) await User.findOneAndUpdate({ email: u.email }, u, { upsert: true, runValidators: true });

console.log('Seeded 3 doctors and 2 users');
await mongoose.disconnect();
