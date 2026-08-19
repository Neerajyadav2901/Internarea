const express = require("express");
const router = express.Router();
const User = require("../Model/User");
const nodemailer = require("nodemailer");
const UAParser = require("ua-parser-js"); // NAYA IMPORT
require("dotenv").config();

// Nodemailer setup for sending OTPs
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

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
// UPDATED ROUTE: Sync Firebase User to MongoDB & Security Tracking
// ==========================================
router.post("/sync", async (req, res) => {
  try {
    const { uid, name, email, photo, action, otp, sessionVerified } = req.body;

    // 1. Extract Device & Browser Info
    const parser = new UAParser(req.headers['user-agent']);
    const ua = parser.getResult();
    const browser = ua.browser.name || "Unknown";
    const os = ua.os.name || "Unknown";
    const deviceType = ua.device.type || "desktop"; // if undefined, it's usually desktop
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || "Unknown";

    // 2. Security Rule 1: Mobile Time Restriction (10:00 AM - 1:00 PM IST)
    if (deviceType === "mobile" || deviceType === "tablet") {
      const now = new Date();
      const options = { timeZone: "Asia/Kolkata", hour: "numeric", hour12: false };
      const formatter = new Intl.DateTimeFormat("en-US", options);
      const hour = parseInt(formatter.format(now), 10);
      
      // If time is before 10 AM or 1 PM (13:00) onwards, Block Access
      if (hour < 10 || hour >= 13) {
        return res.status(403).json({ 
          error: "Access Denied: Mobile login is only permitted between 10:00 AM and 1:00 PM IST." 
        });
      }
    }

    // Check if the user already exists in the database
    let user = await User.findOne({ uid });

    // If user doesn't exist, create a new one
    if (!user) {
      user = new User({
        uid,
        name,
        email,
        photo,
        plan: "Free",
        applicationsThisMonth: 0,
        language: "en",
        loginHistory: []
      });
    }

    // 3. Security Rule 2: Google Chrome OTP Verification
    if (browser.includes("Chrome") && !sessionVerified) {
      if (action !== "verify_login_otp") {
        // Generate and Send OTP
        const loginOtp = Math.floor(100000 + Math.random() * 900000).toString();
        user.otp = loginOtp;
        user.otpExpiresAt = new Date(Date.now() + 10 * 60000); // 10 mins expiry
        await user.save();

        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: email,
          subject: "Security Alert: Chrome Login Verification",
          text: `We detected a login attempt from Google Chrome. Your verification OTP is: ${loginOtp}. Valid for 10 minutes.`
        };
        await transporter.sendMail(mailOptions);
        
        return res.status(206).json({ 
          requireOtp: true, 
          message: "OTP sent to your email for Chrome verification." 
        });
      } 
      
      // If action IS verify_login_otp
      if (action === "verify_login_otp") {
        if (!user.otp || user.otp !== otp || user.otpExpiresAt < new Date()) {
          return res.status(400).json({ error: "Invalid or expired OTP" });
        }
        // Clear OTP after successful verification
        user.otp = undefined;
        user.otpExpiresAt = undefined;
      }
    }

    // 4. Save Login History
    if (!user.loginHistory) {
      user.loginHistory = [];
    }
    
    user.loginHistory.unshift({ ip, browser, os, deviceType, timestamp: new Date() });
    
    // Keep only last 20 logins to save database space
    if (user.loginHistory.length > 20) {
      user.loginHistory.pop();
    }

    await user.save();
    res.status(200).json({ success: true, user });

  } catch (error) {
    console.error("Sync Error:", error);
    res.status(500).json({ error: "Failed to sync user" });
  }
});

// ==========================================
// NEW ROUTE: Get User Profile & Login History
// ==========================================
router.get("/profile/:uid", async (req, res) => {
  try {
    const user = await User.findOne({ uid: req.params.uid });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: "Server error fetching profile" });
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

// ==========================================
// NEW ROUTES: Multi-Language (French OTP Verification)
// ==========================================

// 1. Send OTP specifically for French language switch
router.post("/send-language-otp", async (req, res) => {
  try {
    const { uid } = req.body;
    const user = await User.findOne({ uid });

    if (!user) return res.status(404).json({ error: "User not found" });

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpiresAt = new Date(Date.now() + 10 * 60000); // 10 mins expiry
    await user.save();

    // Send Email via Nodemailer
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Security Verification: Language Change to French - InternArea",
      text: `Your OTP to switch language to French is: ${otp}. It is valid for 10 minutes.`,
    };
    await transporter.sendMail(mailOptions);

    res.status(200).json({ success: true, message: "OTP sent to your email for French verification." });
  } catch (error) {
    console.error("Language OTP Error:", error);
    res.status(500).json({ error: "Failed to send OTP" });
  }
});

// 2. Verify OTP and Update Language to French
router.post("/verify-language-otp", async (req, res) => {
  try {
    const { uid, otp } = req.body;
    const user = await User.findOne({ uid });

    if (!user) return res.status(404).json({ error: "User not found" });
    if (!user.otp || user.otp !== otp || user.otpExpiresAt < new Date()) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    // Clear OTP fields and update language to French
    user.otp = undefined;
    user.otpExpiresAt = undefined;
    user.language = "fr";
    await user.save();

    res.status(200).json({ success: true, message: "Language successfully changed to French!" });
  } catch (error) {
    console.error("Verify Language OTP Error:", error);
    res.status(500).json({ error: "Verification failed" });
  }
});

module.exports = router;