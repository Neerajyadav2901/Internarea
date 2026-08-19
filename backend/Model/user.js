const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  uid: {
    type: String,
    required: true,
    unique: true,
  },
  name: String,
  email: String,
  phone: String,
  photo: String,

  friends: {
    type: [String],
    default: [],
  },

  password: String,
  lastPasswordResetAt: Date,

  plan: {
    type: String,
    default: "Free",
  },

  applicationsThisMonth: {
    type: Number,
    default: 0,
  },

  hasPremiumResume: { type: Boolean, default: false },
  resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume' },

  otp: String,
  otpExpiresAt: Date,
  language: {
    type: String,
    default: "en"
  },
  
  // Login History Array
  loginHistory: [{
    ip: String,
    browser: String,
    os: String,
    deviceType: String,
    timestamp: { type: Date, default: Date.now }
  }]
});

// 🔥 THE MAGIC FIX: Check if model exists before compiling
module.exports = mongoose.models.User || mongoose.model("User", UserSchema);