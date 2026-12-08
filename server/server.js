require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const Appointment = require('./models/Appointment');

const { PORT = 5000, MONGO_URI, JWT_SECRET } = process.env;

if (!MONGO_URI || !JWT_SECRET) {
  console.error('Missing MONGO_URI or JWT_SECRET. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

connectDB(MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected');
    // Build indexes now so a problem with the slot index shows up at startup.
    await Appointment.init().catch((err) => console.warn('Index warning:', err.message));
    app.listen(PORT, () => console.log(`MediSlot API running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
