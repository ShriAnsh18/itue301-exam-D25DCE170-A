const crypto = require('crypto');
const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { NEXT_STATUS, computeFee } = require('../utils/constants');

const DOCTOR_FIELDS = 'name specialization';

// The :id in the URL can be the Mongo _id or the appointmentNo (e.g. APT-482913).
function findAppointment(id) {
  return mongoose.isObjectIdOrHexString(id)
    ? Appointment.findById(id)
    : Appointment.findOne({ appointmentNo: id });
}

const newAppointmentNo = () => `APT-${crypto.randomInt(100000, 1000000)}`;

// POST /api/v1/appointments  (patient). Body already checked by validateAppointment.
exports.bookAppointment = asyncHandler(async (req, res) => {
  const { doctorId, timeSlot, visitType } = req.body;
  const date = req.appointmentDate;

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) throw new AppError('Doctor not found', 404);
  if (!doctor.isAvailable) throw new AppError('This doctor is not available right now', 409);

  const slotTaken = await Appointment.findOne({
    doctorId,
    date,
    timeSlot,
    status: { $ne: 'cancelled' },
  });
  if (slotTaken) throw new AppError('This slot is already booked for the selected doctor', 409);

  const fee = computeFee(doctor.consultationFee, visitType); // never trust a fee from the client

  // appointmentNo is random, so retry in the (rare) case of a collision.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const appointment = await Appointment.create({
        appointmentNo: newAppointmentNo(),
        patientId: req.user.id,
        doctorId,
        date,
        timeSlot,
        visitType,
        fee,
      });
      await appointment.populate('doctorId', DOCTOR_FIELDS);

      // Task 5: emit an "appointment booked" event here
      return res.status(201).json(appointment);
    } catch (err) {
      if (err.code !== 11000) throw err;
      // Duplicate on the slot index = someone booked it between our check and the insert.
      if (!err.keyPattern || !err.keyPattern.appointmentNo) {
        throw new AppError('This slot is already booked for the selected doctor', 409);
      }
    }
  }
  throw new AppError('Could not generate an appointment number, please retry', 500);
});

// GET /api/v1/appointments/my  (patient)
exports.myAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .populate('doctorId', DOCTOR_FIELDS)
    .sort({ date: -1, timeSlot: -1 });
  res.json(appointments);
});

// PATCH /api/v1/appointments/:id/cancel  (owner only)
exports.cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await findAppointment(req.params.id);
  if (!appointment) throw new AppError('Appointment not found', 404);

  if (appointment.patientId.toString() !== req.user.id) {
    throw new AppError('You can only cancel your own appointments', 403);
  }
  if (appointment.status !== 'booked') {
    throw new AppError(`Cannot cancel an appointment that is ${appointment.status}`, 409);
  }

  appointment.status = 'cancelled';
  await appointment.save();
  await appointment.populate('doctorId', DOCTOR_FIELDS);

  res.json(appointment);
});

// PATCH /api/v1/appointments/:id/status  (doctor): moves to the next status
exports.advanceStatus = asyncHandler(async (req, res) => {
  const appointment = await findAppointment(req.params.id);
  if (!appointment) throw new AppError('Appointment not found', 404);

  const next = NEXT_STATUS[appointment.status];
  if (!next) throw new AppError(`Cannot move an appointment that is ${appointment.status}`, 409);

  appointment.status = next;
  await appointment.save();
  await appointment.populate('doctorId', DOCTOR_FIELDS);

  res.json(appointment);
});
