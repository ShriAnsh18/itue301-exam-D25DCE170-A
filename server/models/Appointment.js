const mongoose = require('mongoose');
const { TIME_SLOTS, VISIT_TYPES, STATUSES } = require('../utils/constants');

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: { type: String, required: true, unique: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: Date, required: [true, 'Date is required'] },
    timeSlot: {
      type: String,
      required: [true, 'Time slot is required'],
      enum: { values: TIME_SLOTS, message: 'Invalid time slot' },
    },
    visitType: {
      type: String,
      required: [true, 'Visit type is required'],
      enum: { values: VISIT_TYPES, message: 'Visit type must be in-person or video' },
    },
    fee: { type: Number, required: true, min: [0, 'Fee cannot be negative'], max: [100000, 'Fee too large'] },
    status: {
      type: String,
      enum: { values: STATUSES, message: 'Invalid status' },
      default: 'booked',
    },
  },
  { collection: 'Appointment', timestamps: true, versionKey: false }
);

// One live appointment per doctor + date + slot. Cancelled ones free the slot.
// This is the race-safe backstop; the controller also checks first for a friendly 409.
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['booked', 'checked-in', 'in-consultation', 'completed'] },
    },
  }
);
appointmentSchema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
