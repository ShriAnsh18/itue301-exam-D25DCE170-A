const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const allStrings = (...values) => values.every((v) => typeof v === 'string');

// POST /api/v1/auth/register  (role is always "patient"; any role in the body is ignored)
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body || {};

  if (!name || !email || !password || !phone || !allStrings(name, email, password, phone)) {
    throw new AppError('name, email, password and phone are required', 400);
  }
  if (password.length < 6) throw new AppError('Password must be at least 6 characters', 400);

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) throw new AppError('An account with this email already exists', 409);

  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hash, phone, role: 'patient' });

  res.status(201).json({ user }); // toJSON strips the password hash
});

// POST /api/v1/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password || !allStrings(email, password)) {
    throw new AppError('email and password are required', 400);
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  // Same message for unknown email and wrong password, so accounts cannot be probed.
  const ok = user && (await bcrypt.compare(password, user.password));
  if (!ok) throw new AppError('Invalid email or password', 401);

  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });

  res.json({ token, user });
});
