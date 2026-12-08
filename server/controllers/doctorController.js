const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/v1/doctors  (public)
exports.listDoctors = asyncHandler(async (req, res) => {
  // Task 5: serve this from node-cache first
  const doctors = await Doctor.find().sort({ name: 1 });
  res.json(doctors);
});

// PATCH /api/v1/doctors/:id  (doctor): toggles isAvailable
exports.toggleAvailability = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id)) throw new AppError('Invalid doctor id', 400);

  const doctor = await Doctor.findById(id);
  if (!doctor) throw new AppError('Doctor not found', 404);

  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();

  // Task 5: invalidate the doctors cache here
  res.json(doctor);
});
