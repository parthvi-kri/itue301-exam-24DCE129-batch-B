import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomBytes } from 'node:crypto';
import { users } from '../data/store.js';

const router = Router();

router.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  const fail = (status, message) => res.status(status).json({ success: false, message });

  if (!name || !email || !password) return fail(400, 'name, email and password are required');
  if (phone && !/^\d{10}$/.test(phone)) return fail(400, 'phone must be 10 digits');

  const hashed = await bcrypt.hash(String(password), 10);
  const lower = String(email).toLowerCase();
  // Checked after hashing so two quick requests cannot both pass
  if (users.some((u) => u.email === lower)) return fail(409, 'Email already registered');

  // Role is fixed here. Any role sent by the client is ignored.
  const user = { _id: randomBytes(12).toString('hex'), name, email: lower, password: hashed, phone, role: 'patient' };
  users.push(user);
  res.status(201).json({ success: true, user: { name, email: lower, role: user.role } });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const user = users.find((u) => u.email === String(email).toLowerCase());
  const ok = user && (await bcrypt.compare(String(password), user.password));
  if (!ok) return res.status(401).json({ success: false, message: 'Invalid email or password' });

  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, token, user: { name: user.name, email: user.email, role: user.role } });
});

export default router;
