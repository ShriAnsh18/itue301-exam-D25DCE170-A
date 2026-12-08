// Creates demo doctors plus a doctor login and a patient login. Safe to run twice.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const Doctor = require('../models/Doctor');

const DOCTORS = [
  { name: 'Dr. Meera Shah', specialization: 'Cardiology', consultationFee: 800 },
  { name: 'Dr. Arjun Patel', specialization: 'Dermatology', consultationFee: 500 },
  { name: 'Dr. Nisha Rao', specialization: 'Paediatrics', consultationFee: 450 },
];

const USERS = [
  { name: 'Demo Doctor', email: 'doctor@medislot.com', password: 'Doctor@123', phone: '9000000001', role: 'doctor' },
  { name: 'Demo Patient', email: 'patient@medislot.com', password: 'Patient@123', phone: '9000000002', role: 'patient' },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  for (const d of DOCTORS) {
    await Doctor.updateOne({ name: d.name }, { $setOnInsert: d }, { upsert: true });
  }
  for (const u of USERS) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) await User.create({ ...u, password: await bcrypt.hash(u.password, 10) });
  }

  console.log('Seeded doctors and demo accounts:');
  USERS.forEach((u) => console.log(`  ${u.role}: ${u.email} / ${u.password}`));
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
