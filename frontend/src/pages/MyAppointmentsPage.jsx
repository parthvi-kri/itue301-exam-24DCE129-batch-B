import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

const STATUSES = ['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];
const VISIT_TYPES = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [visitType, setVisitType] = useState('All');
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const handleExpired = () => {
    logout();
    navigate('/');
  };

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api('/appointments/my', { token });
        setAppointments(res.data);
      } catch (err) {
        if (err.status === 401) return handleExpired();
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const handleCancel = async (appointmentNo) => {
    const { _id } = appointments.find((a) => a.appointmentNo === appointmentNo);
    setError('');
    try {
      const res = await api(`/appointments/${_id}/cancel`, { method: 'PATCH', token });
      // Replace only the cancelled item, without fetching the list again
      setAppointments((list) => list.map((a) => (a._id === _id ? res.data : a)));
    } catch (err) {
      if (err.status === 401) return handleExpired();
      setError(err.message);
    }
  };

  // Derived from the fetched array, so changing a filter makes no API call
  const visible = appointments.filter(
    (a) => (status === 'All' || a.status === status) && (visitType === 'All' || a.visitType === visitType)
  );

  if (loading) return <p className="muted">Loading your appointments…</p>;

  return (
    <>
      <h1>My appointments</h1>
      {error && <p className="error">{error}</p>}
      <div className="filters">
        <label>Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Visit type
          <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
            {VISIT_TYPES.map((v) => <option key={v}>{v}</option>)}
          </select>
        </label>
      </div>
      {!error && visible.length === 0 && <p className="muted">No appointments to show.</p>}
      <div className="grid">
        {visible.map((a) => (
          <AppointmentCard key={a._id} {...a} doctorName={a.doctorId.name} onCancel={handleCancel} />
        ))}
      </div>
    </>
  );
}
