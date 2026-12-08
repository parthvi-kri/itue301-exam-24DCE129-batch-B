import { Router } from 'express';
import authGuard from '../middleware/authGuard.js';
import authorize from '../middleware/authorize.js';
import Doctor from '../models/Doctor.js';

const router = Router();

router.get('/', async (req, res) => res.json({ success: true, data: await Doctor.find() }));

router.patch('/:id', authGuard, authorize('doctor'), async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();
  res.json({ success: true, data: doctor });
});

export default router;
