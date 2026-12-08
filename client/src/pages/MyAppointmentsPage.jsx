import { useEffect, useState } from 'react';
import AppointmentCard from '../components/AppointmentCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';

export default function MyAppointmentsPage() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/appointments/my', { token })
      .then(setAppointments)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  // The page owns the API call; the card only reports the click.
  async function handleCancel(appointmentNo) {
    try {
      await apiFetch(`/appointments/${appointmentNo}/cancel`, { method: 'PATCH', token });
      setAppointments((list) =>
        list.map((a) => (a.appointmentNo === appointmentNo ? { ...a, status: 'cancelled' } : a))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <main className="page"><p>Loading your appointments...</p></main>;

  return (
    <main className="page">
      <h1>My appointments</h1>
      {error && <p className="error">{error}</p>}
      {appointments.length === 0 && !error && <p>You have no appointments yet.</p>}
      <div className="grid">
        {appointments.map((a) => (
          <AppointmentCard key={a.appointmentNo} {...a} onCancel={handleCancel} />
        ))}
      </div>
    </main>
  );
}
