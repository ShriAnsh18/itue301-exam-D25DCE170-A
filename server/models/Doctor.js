const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Doctor name is required'], trim: true },
    specialization: { type: String, required: [true, 'Specialization is required'], trim: true },
    consultationFee: {
      type: Number,
      required: [true, 'Consultation fee is required'],
      min: [0, 'Fee cannot be negative'],
      max: [100000, 'Fee cannot exceed 100000'],
    },
    isAvailable: { type: Boolean, default: true },
  },
  { collection: 'Doctor', versionKey: false }
);

module.exports = mongoose.model('Doctor', doctorSchema);
