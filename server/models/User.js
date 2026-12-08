const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [60, 'Name must be at most 60 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    // Stores the bcrypt hash. select:false keeps it out of queries by default.
    password: { type: String, required: [true, 'Password is required'], select: false },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      match: [/^\d{10}$/, 'Phone must be a 10-digit number'],
    },
    role: {
      type: String,
      enum: { values: ['patient', 'doctor', 'admin'], message: 'Role must be patient, doctor or admin' },
      default: 'patient',
    },
  },
  {
    collection: 'User',
    timestamps: true,
    toJSON: {
      // Never send the password hash in any response.
      transform(doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model('User', userSchema);
