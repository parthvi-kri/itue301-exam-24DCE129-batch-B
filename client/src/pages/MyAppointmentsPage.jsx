import { useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';

// Sample data. Task 2 replaces this with an API call.
const SAMPLE = [
  { appointmentNo: 'APT-001', doctorName: 'Dr. Asha Mehta', date: '2026-12-10', timeSlot: '09:30', visitType: 'video', status: 'booked', fee: 400 },
  { appointmentNo: 'APT-002', doctorName: 'Dr. Rohan Shah', date: '2026-12-12', timeSlot: '11:00', visitType: 'in-person', status: 'checked-in', fee: 800 },
  { appointmentNo: 'APT-003', doctorName: 'Dr. Asha Mehta', date: '2026-11-20', timeSlot: '10:00', visitType: 'in-person', status: 'completed', fee: 500 },
];

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState(SAMPLE);

  const handleCancel = (appointmentNo) =>
    setAppointments((list) =>
      list.map((a) => (a.appointmentNo === appointmentNo ? { ...a, status: 'cancelled' } : a))
    );

  return (
    <>
      <h1>My appointments</h1>
      <div className="grid">
        {appointments.map((a) => (
          <AppointmentCard key={a.appointmentNo} {...a} onCancel={handleCancel} />
        ))}
      </div>
    </>
  );
}
