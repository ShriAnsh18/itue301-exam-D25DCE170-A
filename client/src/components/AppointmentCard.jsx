// Presentational only: receives data + onCancel, never calls the API.
const STATUS_COLORS = {
  booked: '#2563eb',          // blue
  'checked-in': '#0d9488',    // teal
  'in-consultation': '#ea580c', // orange
  completed: '#16a34a',       // green
  cancelled: '#6b7280',       // grey
};

// Works on ISO strings ("2026-12-10T00:00:00.000Z") and "YYYY-MM-DD".
// Slicing avoids timezone shifts that new Date() can introduce.
export function formatDate(value) {
  if (!value) return '';
  const [y, m, d] = String(value).slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  return (
    <article className="card">
      <div className="card-head">
        <h3>{appointmentNo}</h3>
        <span className="pill" style={{ backgroundColor: STATUS_COLORS[status] || '#6b7280' }}>
          {status}
        </span>
      </div>

      <p className="card-doctor">
        {doctorName}
        {visitType === 'video' && <span className="tag-video">VIDEO</span>}
      </p>

      <dl className="card-details">
        <div><dt>Date</dt><dd>{formatDate(date)}</dd></div>
        <div><dt>Time</dt><dd>{timeSlot}</dd></div>
        <div><dt>Visit type</dt><dd>{visitType}</dd></div>
        <div><dt>Fee</dt><dd>₹{fee}</dd></div>
      </dl>

      {status === 'booked' && (
        <button className="btn btn-danger" onClick={() => onCancel(appointmentNo)}>
          Cancel
        </button>
      )}
    </article>
  );
}
