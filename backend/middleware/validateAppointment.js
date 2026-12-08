const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const VISIT_TYPES = ['in-person', 'video'];

export default function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body || {};
  const fail = (message) => res.status(400).json({ success: false, message });

  if (!/^[a-f\d]{24}$/i.test(doctorId || '')) return fail('doctorId must be a valid ObjectId');

  const parsed = new Date(`${date}T00:00:00Z`);
  const isRealDate =
    /^\d{4}-\d{2}-\d{2}$/.test(date || '') && !isNaN(parsed) && parsed.toISOString().startsWith(date);
  if (!isRealDate) return fail('date must be a valid date (YYYY-MM-DD)');
  if (date < new Date().toLocaleDateString('en-CA')) return fail('date cannot be in the past');

  if (!SLOTS.includes(timeSlot)) return fail('Invalid time slot');
  if (!VISIT_TYPES.includes(visitType)) return fail('visitType must be in-person or video');
  next();
}
