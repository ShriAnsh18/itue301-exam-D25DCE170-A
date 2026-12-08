// fetch wrapper. VITE_USE_MOCK=true returns mock data so the UI works before
// the Express backend (Task 3) is running.
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const BASE = `${API_URL}/api/v1`;

// Error that carries the HTTP status so pages can react to 401 / 409.
function httpError(message, status) {
  const err = new Error(message);
  err.status = status;
  return err;
}

const MOCK_DOCTORS = [
  { _id: 'd1', name: 'Dr. Meera Shah', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
  { _id: 'd2', name: 'Dr. Arjun Patel', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
  { _id: 'd3', name: 'Dr. Nisha Rao', specialization: 'Paediatrics', consultationFee: 450, isAvailable: true },
];

let mockAppointments = [
  { appointmentNo: 'APT-1001', doctorId: 'd1', doctorName: 'Dr. Meera Shah', date: '2026-12-10T00:00:00.000Z', timeSlot: '10:00', visitType: 'in-person', fee: 800, status: 'booked' },
  { appointmentNo: 'APT-1002', doctorId: 'd2', doctorName: 'Dr. Arjun Patel', date: '2026-12-11T00:00:00.000Z', timeSlot: '11:30', visitType: 'video', fee: 400, status: 'checked-in' },
  { appointmentNo: 'APT-1003', doctorId: 'd3', doctorName: 'Dr. Nisha Rao', date: '2026-12-02T00:00:00.000Z', timeSlot: '09:30', visitType: 'in-person', fee: 450, status: 'completed' },
  { appointmentNo: 'APT-1004', doctorId: 'd1', doctorName: 'Dr. Meera Shah', date: '2026-12-14T00:00:00.000Z', timeSlot: '09:00', visitType: 'video', fee: 640, status: 'booked' },
];

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

async function mockRequest(path, options) {
  await delay(600);
  const method = options.method || 'GET';
  const body = options.body ? JSON.parse(options.body) : {};

  if (path === '/auth/login') {
    const role = body.email?.startsWith('doctor') ? 'doctor' : 'patient';
    return { token: 'mock-jwt', user: { name: body.email.split('@')[0], email: body.email, role } };
  }
  if (path === '/doctors') return MOCK_DOCTORS;
  if (path === '/appointments/my') return mockAppointments;

  if (path === '/appointments' && method === 'POST') {
    const taken = mockAppointments.some(
      (a) => a.doctorId === body.doctorId && a.date.slice(0, 10) === body.date &&
             a.timeSlot === body.timeSlot && a.status !== 'cancelled'
    );
    if (taken) throw httpError('This doctor is already booked for that date and time slot.', 409);
    const doc = MOCK_DOCTORS.find((d) => d._id === body.doctorId);
    const created = {
      appointmentNo: `APT-${1000 + mockAppointments.length + 1}`,
      doctorId: doc._id,
      doctorName: doc.name,
      date: `${body.date}T00:00:00.000Z`,
      timeSlot: body.timeSlot,
      visitType: body.visitType,
      fee: Math.round(doc.consultationFee * (body.visitType === 'video' ? 0.8 : 1)),
      status: 'booked',
    };
    mockAppointments = [created, ...mockAppointments];
    return created;
  }

  const m = path.match(/^\/appointments\/([^/]+)\/cancel$/);
  if (m && method === 'PATCH') {
    mockAppointments = mockAppointments.map((a) =>
      a.appointmentNo === m[1] ? { ...a, status: 'cancelled' } : a
    );
    return mockAppointments.find((a) => a.appointmentNo === m[1]);
  }
  throw httpError('Mock route not found: ' + path, 404);
}

export async function apiFetch(path, { token, ...options } = {}) {
  if (USE_MOCK) return mockRequest(path, options);

  const res = await fetch(BASE + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw httpError(data.message || `Request failed (${res.status})`, res.status);
  return data;
}
