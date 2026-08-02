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
});

module.exports = mongoose.model("User", UserSchema);