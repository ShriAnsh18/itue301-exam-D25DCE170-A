import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const today = new Date().toISOString().slice(0, 10);

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookedNo, setBookedNo] = useState('');

  // Controlled form inputs
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  function handleUnauthorized() {
    logout();
    navigate('/');
  }

  useEffect(() => {
    apiFetch('/doctors', { token })
      .then(setDoctors)
      .catch((err) => {
        if (err.status === 401) return handleUnauthorized();
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [token]);

  // Derived during render: NOT stored in state.
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? Math.round(selectedDoctor.consultationFee * (visitType === 'video' ? 0.8 : 1))
    : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedNo('');
    setSubmitting(true);
    try {
      const data = await apiFetch('/appointments', {
        method: 'POST',
        token,
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });
      const created = data.appointment ?? data;
      setBookedNo(created.appointmentNo);
    } catch (err) {
      if (err.status === 401) return handleUnauthorized();
      setError(err.message); // e.g. "slot already taken" from the server
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <main className="page"><p role="status">Loading doctors...</p></main>;

  return (
    <main className="page narrow">
      <h1>Book an appointment</h1>

      {bookedNo && (
        <p className="success" role="status">
          Appointment booked. Your appointment number is <strong>{bookedNo}</strong>.{' '}
          <Link to="/my-appointments">View my appointments</Link>
        </p>
      )}

      <form onSubmit={handleSubmit} className="form">
        <label>
          Doctor
          <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
            <option value="">Select a doctor</option>
            {doctors.filter((d) => d.isAvailable).map((d) => (
              <option key={d._id} value={d._id}>
                {d.name} ({d.specialization}) - ₹{d.consultationFee}
              </option>
            ))}
          </select>
        </label>

        <label>
          Date
          <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>

        <label>
          Time slot
          <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
            {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>

        <fieldset>
          <legend>Visit type</legend>
          <label className="inline">
            <input type="radio" name="visitType" value="in-person"
              checked={visitType === 'in-person'} onChange={(e) => setVisitType(e.target.value)} />
            In-person
          </label>
          <label className="inline">
            <input type="radio" name="visitType" value="video"
              checked={visitType === 'video'} onChange={(e) => setVisitType(e.target.value)} />
            Video (20% off)
          </label>
        </fieldset>

        <p className="fee">Payable fee: ₹{payableFee ?? '___'}</p>

        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={submitting || !doctorId}>
          {submitting ? 'Booking...' : 'Book appointment'}
        </button>
      </form>
    </main>
  );
}
