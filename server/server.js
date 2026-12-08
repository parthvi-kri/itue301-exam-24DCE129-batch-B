import express from 'express';

const app = express();
app.use(express.json());

// Temporary in-memory data. MongoDB, JWT and bcrypt come in Tasks 3 and 4.
const users = [
  { name: 'Demo Patient', email: 'patient@medislot.com', password: '123456', role: 'patient' },
  { name: 'Demo Doctor', email: 'doctor@medislot.com', password: '123456', role: 'doctor' },
];
const doctors = [
  { _id: 'd1', name: 'Dr. Asha Mehta', specialization: 'General Physician', consultationFee: 500, isAvailable: true },
  { _id: 'd2', name: 'Dr. Rohan Shah', specialization: 'Dermatologist', consultationFee: 800, isAvailable: true },
  { _id: 'd3', name: 'Dr. Neha Patel', specialization: 'Cardiologist', consultationFee: 1200, isAvailable: false },
];

app.post('/api/v1/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const found = users.find((u) => u.email === email && u.password === password);
  if (!found) return res.status(401).json({ message: 'Invalid email or password' });
  const { name, role } = found;
  res.json({ token: `demo-token-${role}`, user: { name, email, role } });
});

app.get('/api/v1/doctors', (req, res) => res.json(doctors));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));
