import { Router } from 'express';
import authGuard from '../middleware/authGuard.js';
import authorize from '../middleware/authorize.js';
import Doctor from '../models/Doctor.js';
import cache, { DOCTORS_KEY } from '../cache.js';

const router = Router();

router.get('/', async (req, res) => {
  const cached = cache.get(DOCTORS_KEY);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.json({ success: true, data: cached });
  }
  const doctors = await Doctor.find().lean(); // plain objects are cheap to cache
  cache.set(DOCTORS_KEY, doctors);
  res.set('X-Cache', 'MISS');
  res.json({ success: true, data: doctors });
});

router.patch('/:id', authGuard, authorize('doctor'), async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();
  cache.del(DOCTORS_KEY); // the next GET reads fresh data
  res.json({ success: true, data: doctor });
});

export default router;
