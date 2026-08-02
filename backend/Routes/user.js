const express = require("express");
const router = express.Router();
const User = require("../Model/User");

// Random password generator helper function
const generatePassword = (length = 10) => {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let password = "";

  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return password;
};

// ==========================================
// NEW ROUTE: Sync Firebase User to MongoDB
// ==========================================
router.post("/sync", async (req, res) => {
  try {
    const { uid, name, email, photo } = req.body;

    // Check if the user already exists in the database
    let user = await User.findOne({ uid });

    // If user doesn't exist, create a new one with default "Free" plan
    if (!user) {
      user = new User({
        uid,
        name,
        email,
        photo,
        plan: "Free",
        applicationsThisMonth: 0,
      });
      await user.save();
    }

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Sync Error:", error);
    res.status(500).json({ error: "Failed to sync user" });
  }
});

// ==========================================
// EXISTING ROUTE: Forgot Password
// ==========================================
router.post("/forgot-password", async (req, res) => {
  try {
    const { emailOrPhone } = req.body;

    if (!emailOrPhone) {
      return res.status(400).json({
        error: "Please provide your registered email or phone number."
      });
    }

    const user = await User.findOne({
      $or: [
        { email: emailOrPhone },
        { phone: emailOrPhone }
      ]
    });

    if (!user) {
      return res.status(404).json({
        error: "No account found with this email or phone number."
      });
    }

    if (user.lastPasswordResetAt) {
      const today = new Date();
      const lastReset = new Date(user.lastPasswordResetAt);

      if (
        today.getFullYear() === lastReset.getFullYear() &&
        today.getMonth() === lastReset.getMonth() &&
        today.getDate() === lastReset.getDate()
      ) {
        return res.status(429).json({
          error: "You can use this option only once per day."
        });
      }
    }

    const newPassword = generatePassword();

    user.password = newPassword;
    user.lastPasswordResetAt = new Date();

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successful!",
      newPassword
    });

  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;