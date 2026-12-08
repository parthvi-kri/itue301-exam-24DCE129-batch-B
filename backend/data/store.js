import bcrypt from 'bcryptjs';

// Temporary in-memory data. Task 4 replaces this file with Mongoose models.
const hash = bcrypt.hashSync('123456', 10);

export const users = [
  { _id: 'a00000000000000000000001', name: 'Demo Patient', email: 'patient@medislot.com', password: hash, role: 'patient' },
  { _id: 'a00000000000000000000002', name: 'Demo Doctor', email: 'doctor@medislot.com', password: hash, role: 'doctor' },
];

export const doctors = [
  { _id: 'd00000000000000000000001', name: 'Dr. Asha Mehta', specialization: 'General Physician', consultationFee: 500, isAvailable: true },
  { _id: 'd00000000000000000000002', name: 'Dr. Rohan Shah', specialization: 'Dermatologist', consultationFee: 800, isAvailable: true },
  { _id: 'd00000000000000000000003', name: 'Dr. Neha Patel', specialization: 'Cardiologist', consultationFee: 1200, isAvailable: false },
];

export const appointments = [];
