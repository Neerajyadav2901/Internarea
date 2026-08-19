// FILE: backend/Model/Job.js
const mongoose = require("mongoose");

const JobSchema = new mongoose.Schema({
  title: { type: String, default: "" },
  company: { type: String, default: "" },
  location: { type: String, default: "" },
  Experience: { type: String, default: "" },
  category: { type: String, default: "" },
  aboutCompany: { type: String, default: "" },
  aboutJob: { type: String, default: "" },
  whoCanApply: { type: String, default: "" },
  perks: { type: String, default: "" },
  AdditionalInfo: { type: String, default: "" },
  CTC: { type: String, default: "" },
  startDate: { type: String, default: "" },
  numberOfOpening: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Job", JobSchema);