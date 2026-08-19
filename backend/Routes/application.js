const express = require("express");
const router = express.Router();
const application = require("../Model/Application");
const User = require("../Model/user"); // <-- FIX: Changed 'User' to 'user' (small 'u')

// Helper: Monthly Limit Plans
const PLAN_LIMITS = {
  Free: 1,
  Bronze: 3,
  Silver: 5,
  Gold: Infinity
};

// 1. Create Application (With Subscription Limits)
router.post("/", async (req, res) => {
  try {
    // Redux se aane wali user object se uid nikal kar Database me dhoonde
    const dbUser = await User.findOne({ uid: req.body.user.uid });
    
    if (!dbUser) {
        return res.status(404).json({ error: "User not found. Please make sure you are logged in properly." });
    }

    // Check user's plan limit
    const currentLimit = PLAN_LIMITS[dbUser.plan] || 1;
    
    // Agar monthly limit cross ho chuki hai, toh error throw karein
    if (dbUser.applicationsThisMonth >= currentLimit) {
        return res.status(403).json({ 
            error: `Application limit reached for ${dbUser.plan} Plan. Please upgrade your subscription to apply for more.` 
        });
    }

    // Application Create karein
    const applicationipdata = new application({
      company: req.body.company,
      category: req.body.category,
      coverLetter: req.body.coverLetter,
      user: req.body.user,
      Application: req.body.Application,
      body: req.body.body,
    });
    
    const savedData = await applicationipdata.save();

    // User ka monthly application count 1 se badha dein
    dbUser.applicationsThisMonth += 1;
    await dbUser.save();

    res.status(201).send(savedData);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Failed to apply for internship" });
  }
});

// 2. Get All Applications
router.get("/", async (req, res) => {
  try {
    const data = await application.find();
    res.json(data).status(200);
  } catch (error) {
    console.log(error);
    res.status(404).json({ error: "internal server error" });
  }
});

// 3. Get Application by ID
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const data = await application.findById(id);
    if (!data) {
      res.status(404).json({ error: "application not found" });
    }
    res.json(data).status(200);
  } catch (error) {
    console.log(error);
    res.status(404).json({ error: "internal server error" });
  }
});

// 4. Update Application Status (Accepted/Rejected)
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { action } = req.body;
  let status;
  
  if (action === "accepted") {
    status = "accepted";
  } else if (action === "rejected") {
    status = "rejected";
  } else {
    res.status(404).json({ error: "Invalid action" });
    return;
  }
  
  try {
    const updateapplication = await application.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true }
    );
    
    if (!updateapplication) {
      res.status(404).json({ error: "Not able to update the application" });
      return;
    }
    
    res.status(200).json({ sucess: true, data: updateapplication });
  } catch (error) {
    res.status(500).json({ error: "internal server error" });
  }
});

module.exports = router;