import { useEffect, useState } from 'react';
import AppointmentCard from '../components/AppointmentCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';

// Next step in the visit flow
const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

export default function DoctorPanel() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/appointments/doctor', { token })
      .then(setAppointments)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  async function advance(appointmentNo, status) {
    const next = NEXT_STATUS[status];
    try {
      await apiFetch(`/appointments/${appointmentNo}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status: next }),
      });
      setAppointments((list) =>
        list.map((a) => (a.appointmentNo === appointmentNo ? { ...a, status: next } : a))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <main className="page"><p>Loading patient queue...</p></main>;

  return (
    <main className="page">
      <h1>Doctor panel</h1>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {appointments.map((a) => (
          <div key={a.appointmentNo}>
            <AppointmentCard {...a} onCancel={() => {}} />
            {NEXT_STATUS[a.status] && (
              <button className="btn btn-block" onClick={() => advance(a.appointmentNo, a.status)}>
                Move to {NEXT_STATUS[a.status]}
              </button>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
