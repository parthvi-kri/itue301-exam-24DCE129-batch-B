import { useEffect, useState } from 'react';

const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/v1/doctors')
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(setDoctors)
      .catch(() => setError('Could not load doctors'));
  }, []);

  // Derived during render, so it can never go out of sync with the form
  const doctor = doctors.find((d) => d._id === doctorId);
  const fee = doctor
    ? Math.round(doctor.consultationFee * (visitType === 'video' ? 0.8 : 1))
    : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage('Form is valid. Saving to the API is added in Task 2.');
  };

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h1>Book an appointment</h1>
      {error && <p className="error">{error}</p>}
      <label>Doctor
        <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
          <option value="">Select a doctor</option>
          {doctors.map((d) => (
            <option key={d._id} value={d._id} disabled={!d.isAvailable}>
              {d.name} - {d.specialization} (₹{d.consultationFee}){!d.isAvailable && ' - unavailable'}
            </option>
          ))}
        </select>
      </label>
      <label>Date
        <input type="date" value={date} min={new Date().toLocaleDateString('en-CA')}
          onChange={(e) => setDate(e.target.value)} required />
      </label>
      <label>Time slot
        <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} required>
          <option value="">Select a time</option>
          {SLOTS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label>Visit type
        <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
          <option value="in-person">In-person</option>
          <option value="video">Video (20% off)</option>
        </select>
      </label>
      <div className="fee">Payable fee: ₹{fee}</div>
      <button className="btn">Book appointment</button>
      {message && <p className="muted">{message}</p>}
    </form>
  );
}
