import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';

const STATUS_OPTIONS = ['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];
const TYPE_OPTIONS = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');

  // An expired or invalid token: clear auth and go back to login.
  function handleUnauthorized() {
    logout();
    navigate('/');
  }

  useEffect(() => {
    let ignore = false; // avoids setting state after unmount / StrictMode re-run

    apiFetch('/appointments/my', { token })
      .then((data) => {
        if (!ignore) setAppointments(data);
      })
      .catch((err) => {
        if (ignore) return;
        if (err.status === 401) return handleUnauthorized();
        setError('Unable to load your appointments. Please try again.');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => { ignore = true; };
  }, [token]);

  // PATCH, then update only that appointment in state (no re-fetch).
  async function handleCancel(appointmentNo) {
    setError('');
    try {
      const data = await apiFetch(`/appointments/${appointmentNo}/cancel`, { method: 'PATCH', token });
      const updated = data.appointment ?? data;
      setAppointments((list) =>
        list.map((a) => (a.appointmentNo === appointmentNo ? { ...a, status: updated.status } : a))
      );
    } catch (err) {
      if (err.status === 401) return handleUnauthorized();
      setError(err.message);
    }
  }

  // Client-side filters on the already-fetched array: no new API request.
  const visible = appointments.filter(
    (a) => (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type)
  );

  if (loading) {
    return <main className="page"><p role="status">Loading your appointments...</p></main>;
  }

  return (
    <main className="page">
      <h1>My appointments</h1>

      <div className="filters">
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label>
          Visit type
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
      </div>

      {error && <p className="error" role="alert">{error}</p>}

      {!error && appointments.length === 0 && <p>You have no appointments yet.</p>}
      {!error && appointments.length > 0 && visible.length === 0 && (
        <p>No appointments match these filters.</p>
      )}

      <div className="grid">
        {visible.map((a) => (
          <AppointmentCard
            key={a._id ?? a.appointmentNo}
            appointmentNo={a.appointmentNo}
            doctorName={a.doctorName ?? a.doctorId?.name}
            date={a.date}
            timeSlot={a.timeSlot}
            visitType={a.visitType}
            status={a.status}
            fee={a.fee}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </main>
  );
}
