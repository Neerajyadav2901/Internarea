const mongoose = require("mongoose");

const ResumeSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  name: String,
  email: String,
  phone: String,
  qualifications: String,
  experience: String,
  personalInfo: String,
  photo: String, // Base64 image string save karne ke liye
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Resume", ResumeSchema);