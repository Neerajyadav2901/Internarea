const express = require("express");
const router = express.Router();
const Razorpay = require("razorpay");
const nodemailer = require("nodemailer");
const User = require("../Model/User"); // Path fix if needed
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

const PLAN_PRICES = {
  Bronze: 100,
  Silver: 300,
  Gold: 1000,
};

// Fixed Middleware: Time Restriction Check (10:00 AM - 11:00 AM IST)
const checkTimeRestriction = (req, res, next) => {
  const now = new Date();
  const options = { timeZone: "Asia/Kolkata", hour: "numeric", hour12: false };
  const formatter = new Intl.DateTimeFormat("en-US", options);
  const hour = parseInt(formatter.format(now), 10);

  // Allow only between 10:00 AM and 10:59 AM
  if (hour !== 10) {
    return res.status(403).json({
      error: "Payments are only allowed between 10:00 AM and 11:00 AM IST.",
    });
  }
  next();
};

// 1. Create Order
router.post("/create-order", async (req, res) => {
  try {
    const { plan } = req.body;
    if (!PLAN_PRICES[plan]) return res.status(400).json({ error: "Invalid Plan" });

    const amount = PLAN_PRICES[plan] * 100; // Amount in paise
    const options = {
      amount: amount,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
    res.status(200).json({ success: true, order });
  } catch (error) {
    console.error("Order Creation Error:", error);
    res.status(500).json({ error: "Order creation failed" });
  }
});

// 2. Verify Payment & Send Email
router.post("/verify-payment", async (req, res) => {
  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature, userId, plan } = req.body;

    const user = await User.findOne({ uid: userId });
    if (!user) return res.status(404).json({ error: "User not found" });

    

    user.plan = plan;
    user.applicationsThisMonth = 0; 
    await user.save();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: `Invoice: ${plan} Plan Subscription - InternArea`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h3>Thank you for your purchase!</h3>
            <p>Hi ${user.name},</p>
            <p>Your payment of ₹${PLAN_PRICES[plan]} for the <b>${plan} Plan</b> was successful.</p>
            <p>Payment ID: ${razorpay_payment_id}</p>
            <p>You can now enjoy unlimited/upgraded applications. Happy Interning!</p>
        </div>
      `,
    };
    await transporter.sendMail(mailOptions);

    res.status(200).json({ success: true, message: "Payment successful and plan updated." });
  } catch (error) {
    console.error("Payment Verification Error:", error);
    res.status(500).json({ error: "Payment verification failed" });
  }
});

module.exports = router;