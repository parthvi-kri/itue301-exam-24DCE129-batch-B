import { Router } from 'express';
import authGuard from '../middleware/authGuard.js';
import authorize from '../middleware/authorize.js';
import validateAppointment from '../middleware/validateAppointment.js';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import appointmentEvents from '../events/appointmentEvents.js';

const router = Router();
const FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];
const fail = (res, status, message) => res.status(status).json({ success: false, message });
const send = async (res, appointment, status = 200) =>
  res.status(status).json({ success: true, data: await appointment.populate('doctorId', 'name specialization') });

router.post('/', authGuard, authorize('patient'), validateAppointment, async (req, res) => {
  const { doctorId, timeSlot, visitType = 'in-person' } = req.body;
  const date = new Date(`${req.body.date}T00:00:00Z`); // midnight UTC, so same days compare equal

  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) return fail(res, 400, 'Doctor is not available');

  const taken = await Appointment.findOne({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } });
  if (taken) return fail(res, 409, 'This slot is already booked. Please choose another.');

  // Fee is computed on the server. A fee sent by the client is never read.
  const fee = Math.round(doctor.consultationFee * (visitType === 'video' ? 0.8 : 1));
  const appointmentNo = `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

  const appointment = await Appointment.create({
    appointmentNo, patientId: req.user.id, doctorId, date, timeSlot, visitType, fee,
  });
  await send(res, appointment, 201);

  // emit() does not wait for the async listener, so the response is not delayed
  appointmentEvents.emit('appointment-booked', {
    appointmentNo,
    doctorName: doctor.name,
    date: req.body.date,
    timeSlot,
  });
});

router.get('/my', authGuard, authorize('patient'), async (req, res) => {
  const data = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 })
    .populate('doctorId', 'name specialization');
  res.json({ success: true, data });
});

router.patch('/:id/cancel', authGuard, authorize('patient'), async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return fail(res, 404, 'Appointment not found');
  if (String(appointment.patientId) !== req.user.id) return fail(res, 403, 'This is not your appointment');
  if (appointment.status !== 'booked') return fail(res, 400, 'Only booked appointments can be cancelled');

  appointment.status = 'cancelled';
  await appointment.save();
  await send(res, appointment);
});

router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return fail(res, 404, 'Appointment not found');

  const next = FLOW[FLOW.indexOf(appointment.status) + 1];
  const allowed = appointment.status !== 'cancelled' && next;
  if (!allowed || req.body?.status !== next) return fail(res, 400, 'Status can only move one step forward');

  appointment.status = next;
  await appointment.save();
  await send(res, appointment);
});

export default router;
