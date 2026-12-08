const mongoose = require('mongoose');
const AppError = require('../utils/AppError');
const { TIME_SLOTS, VISIT_TYPES } = require('../utils/constants');

// Parses "YYYY-MM-DD" (or an ISO string starting with it) into a UTC-midnight Date.
// Returns null for impossible dates such as 2026-02-31.
function parseDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(value)) return null;
  const [y, m, d] = value.slice(0, 10).split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const valid = date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
  return valid ? date : null;
}

// Rejects bad input with 400 before any database call.
module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body || {};
  const problems = [];

  if (typeof doctorId !== 'string' || !mongoose.isObjectIdOrHexString(doctorId)) {
    problems.push('doctorId must be a valid id');
  }

  const day = parseDay(date);
  if (!day) {
    problems.push('date must be a valid date (YYYY-MM-DD)');
  } else {
    const now = new Date();
    const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    if (day < todayUtc) problems.push('date cannot be in the past');
  }

  if (!TIME_SLOTS.includes(timeSlot)) {
    problems.push(`timeSlot must be one of: ${TIME_SLOTS.join(', ')}`);
  }
  if (!VISIT_TYPES.includes(visitType)) {
    problems.push(`visitType must be one of: ${VISIT_TYPES.join(', ')}`);
  }

  if (problems.length) return next(new AppError(problems.join('; '), 400));

  req.appointmentDate = day; // normalised date for the controller
  next();
};
