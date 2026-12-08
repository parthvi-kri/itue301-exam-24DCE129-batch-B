const STATUS_COLORS = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280',
};

// '2026-12-10' -> '10/12/2026'
const formatDate = (iso) => iso.slice(0, 10).split('-').reverse().join('/');

export default function AppointmentCard({
  appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel,
}) {
  return (
    <article className="card">
      <div className="row">
        <small className="muted">{appointmentNo}</small>
        <span className="pill" style={{ background: STATUS_COLORS[status] }}>{status}</span>
      </div>
      <h3>{doctorName}</h3>
      <p>📅 {formatDate(date)} &nbsp; 🕒 {timeSlot}</p>
      <p>{visitType === 'video' ? <span className="tag">VIDEO</span> : 'In-person visit'}</p>
      <div className="row">
        <strong>₹{fee}</strong>
        {status === 'booked' && (
          <button className="btn danger" onClick={() => onCancel(appointmentNo)}>Cancel</button>
        )}
      </div>
    </article>
  );
}
