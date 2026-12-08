import { Router } from 'express';
import authGuard from '../middleware/authGuard.js';
import authorize from '../middleware/authorize.js';
import validateAppointment from '../middleware/validateAppointment.js';
import { appointments, doctors } from '../data/store.js';

const router = Router();
const FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];
const fail = (res, status, message) => res.status(status).json({ success: false, message });

// Replaces doctorId with the doctor's name and specialization
const populate = (appointment) => {
  const { _id, name, specialization } = doctors.find((d) => d._id === appointment.doctorId);
  return { ...appointment, doctorId: { _id, name, specialization } };
};

router.post('/', authGuard, authorize('patient'), validateAppointment, (req, res) => {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;
  const doctor = doctors.find((d) => d._id === doctorId);
  if (!doctor || !doctor.isAvailable) return fail(res, 400, 'Doctor is not available');

  const taken = appointments.some(
    (a) => a.doctorId === doctorId && a.date === date && a.timeSlot === timeSlot && a.status !== 'cancelled'
  );
  if (taken) return fail(res, 409, 'This slot is already booked. Please choose another.');

  // Fee is computed on the server. A fee sent by the client is never read.
  const fee = Math.round(doctor.consultationFee * (visitType === 'video' ? 0.8 : 1));
  const number = appointments.length + 1;
  const appointment = {
    _id: number.toString(16).padStart(24, '0'),
    appointmentNo: `APT-${String(number).padStart(4, '0')}`,
    patientId: req.user.id,
    doctorId, date, timeSlot, visitType, fee,
    status: 'booked',
    createdAt: new Date().toISOString(),
  };
  appointments.push(appointment);
  res.status(201).json({ success: true, data: populate(appointment) });
});

router.get('/my', authGuard, authorize('patient'), (req, res) => {
  const mine = appointments.filter((a) => a.patientId === req.user.id).reverse(); // newest first
  res.json({ success: true, data: mine.map(populate) });
});

router.patch('/:id/cancel', authGuard, authorize('patient'), (req, res) => {
  const appointment = appointments.find((a) => a._id === req.params.id);
  if (!appointment) return fail(res, 404, 'Appointment not found');
  if (appointment.patientId !== req.user.id) return fail(res, 403, 'This is not your appointment');
  if (appointment.status !== 'booked') return fail(res, 400, 'Only booked appointments can be cancelled');

  appointment.status = 'cancelled';
  res.json({ success: true, data: populate(appointment) });
});

router.patch('/:id/status', authGuard, authorize('doctor'), (req, res) => {
  const appointment = appointments.find((a) => a._id === req.params.id);
  if (!appointment) return fail(res, 404, 'Appointment not found');

  const next = FLOW[FLOW.indexOf(appointment.status) + 1];
  const allowed = appointment.status !== 'cancelled' && next;
  if (!allowed || req.body?.status !== next) return fail(res, 400, 'Status can only move one step forward');

  appointment.status = next;
  res.json({ success: true, data: populate(appointment) });
});

export default router;
