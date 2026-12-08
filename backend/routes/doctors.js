import { Router } from 'express';
import authGuard from '../middleware/authGuard.js';
import authorize from '../middleware/authorize.js';
import { doctors } from '../data/store.js';

const router = Router();

router.get('/', (req, res) => res.json({ success: true, data: doctors }));

router.patch('/:id', authGuard, authorize('doctor'), (req, res) => {
  const doctor = doctors.find((d) => d._id === req.params.id);
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

  doctor.isAvailable = !doctor.isAvailable;
  res.json({ success: true, data: doctor });
});

export default router;
