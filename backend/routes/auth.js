import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = Router();

router.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  // Role is not read from the body, so the schema default 'patient' applies
  const user = await User.create({
    name,
    email,
    phone,
    password: password ? await bcrypt.hash(String(password), 10) : undefined,
  });
  res.status(201).json({ success: true, user: { name: user.name, email: user.email, role: user.role } });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  // password has select: false, so ask for it explicitly
  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  const ok = user && (await bcrypt.compare(String(password), user.password));
  if (!ok) return res.status(401).json({ success: false, message: 'Invalid email or password' });

  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, token, user: { name: user.name, email: user.email, role: user.role } });
});

export default router;
