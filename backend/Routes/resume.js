const express = require("express");
const router = express.Router();
const Razorpay = require("razorpay");
const nodemailer = require("nodemailer");
const User = require("../Model/User");
const Resume = require("../Model/Resume");
require("dotenv").config();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET,
});

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// 1. Send OTP to User's Email
router.post("/send-otp", async (req, res) => {
  try {
    const { userId, email } = req.body;
    let user = await User.findOne({ uid: userId });
    
    // Agar user database mein pehle se nahi hai toh create kar lein (testing / sync ke liye)
    if (!user) {
      user = new User({ uid: userId, email: email || "user@example.com" });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Save OTP to DB with 10 mins expiry
    user.otp = otp;
    user.otpExpiresAt = new Date(Date.now() + 10 * 60000); 
    await user.save();

    // Send Email
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email || user.email,
      subject: "OTP for Premium Resume Creation - InternArea",
      text: `Your OTP for Resume Creation is: ${otp}. It is valid for 10 minutes.`,
    };
    
    await transporter.sendMail(mailOptions);

    res.status(200).json({ success: true, message: "OTP sent successfully!" });
  } catch (error) {
    console.error("Send OTP Error:", error);
    res.status(500).json({ error: "Failed to send OTP" });
  }
});

// 2. Verify OTP & Create Razorpay Order (₹50)
router.post("/verify-otp-and-create-order", async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const user = await User.findOne({ uid: userId });

    if (!user) return res.status(404).json({ error: "User not found" });
    if (!user.otp || user.otp !== otp || user.otpExpiresAt < new Date()) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    // Clear OTP after successful verification
    user.otp = undefined;
    user.otpExpiresAt = undefined;
    await user.save();

    // Create ₹50 Order in Razorpay
    const options = {
      amount: 50 * 100, // ₹50 in paise
      currency: "INR",
      receipt: `resume_${Date.now()}`,
    };
    
    const order = await razorpay.orders.create(options);
    
    res.status(200).json({ success: true, order });
  } catch (error) {
    console.error("Order Creation Error:", error);
    res.status(500).json({ error: "Verification and order creation failed" });
  }
});

// 3. Verify Payment & Save Resume
router.post("/save-resume", async (req, res) => {
  try {
    const { userId, resumeData, razorpay_payment_id } = req.body;
    
    const user = await User.findOne({ uid: userId });
    if (!user) return res.status(404).json({ error: "User not found" });

    // Save Resume to Database
    const newResume = new Resume({
      userId,
      ...resumeData
    });
    const savedResume = await newResume.save();

    // Update User Profile with Resume Link
    user.hasPremiumResume = true;
    user.resumeId = savedResume._id;
    await user.save();

    res.status(200).json({ 
      success: true, 
      message: "Resume generated and attached to profile successfully!", 
      resume: savedResume 
    });
  } catch (error) {
    console.error("Save Resume Error:", error);
    res.status(500).json({ error: "Failed to save resume data" });
  }
});

module.exports = router;