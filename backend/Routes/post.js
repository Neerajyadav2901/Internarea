const express = require("express");
const router = express.Router();
const Post = require("../Model/Post");
const User = require("../Model/User");
console.log("User import:", User);router.post("/create", async (req, res) => {
  try {
    const { userId, content, mediaUrl, mediaType } = req.body;

    // User ko database se dhoondho
    const user = await User.findOne({ uid: userId });
    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }

    // Friends count nikalo
    const friendsCount = user.friends ? user.friends.length : 0;

    // RULE 1: Agar 0 friends hain, toh post nahi kar sakta
    if (friendsCount === 0) {
        return res.status(403).json({ 
            error: "You need at least 1 friend to post on the Public Space." 
        });
    }

    // Aaj ke din ka start aur end time define karo
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // Check karo user ne aaj kitni posts ki hain
    const postsToday = await Post.countDocuments({
      user: userId,
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    });

    // RULE 2 & 3: Agar friends 1 se 10 ke beech hain, toh limit check karo.
    // Agar >10 friends hain, toh ye `if` block skip ho jayega (Unlimited posts).
    if (friendsCount <= 10 && postsToday >= friendsCount) {
        return res.status(429).json({ 
            error: `Limit reached! You have ${friendsCount} friend(s), so you can only post ${friendsCount} time(s) per day.` 
        });
    }

    // Agar saari conditions paas ho gayi, toh post save kardo
    const newPost = new Post({
      user: userId,
      content,
      mediaUrl,
      mediaType
    });

    await newPost.save();
    
    res.status(201).json({ 
        success: true, 
        message: "Post uploaded successfully!", 
        post: newPost 
    });

  } catch (error) {
    console.error("Post Create Error: ", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// 2. Get All Public Posts (Feed)
router.get("/", async (req, res) => {
  try {
    // FIX 2: Populate ki jagah manual mapping taaki String UIDs error na dein
    const posts = await Post.find().sort({ createdAt: -1 }).lean();
    const users = await User.find().lean();
    
    // Users ka ek map bana liya taaki post me naam dikh sake
    const userMap = {};
    users.forEach(u => {
        userMap[u.uid] = { name: u.name, photo: u.photo };
    });

    const postsWithUserData = posts.map(post => ({
        ...post,
        user: userMap[post.user] || { name: "Unknown User" }
    }));

    res.status(200).json(postsWithUserData);
  } catch (error) {
    console.error("Fetch Posts Error: ", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// 3. Like a Post
router.put("/like/:id", async (req, res) => {
  try {
    const { userId } = req.body;
    const post = await Post.findById(req.params.id);
    
    if (post.likes.includes(userId)) {
        post.likes.pull(userId); // Unlike
    } else {
        post.likes.push(userId); // Like
    }
    await post.save();
    res.status(200).json(post);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// 4. Comment on a Post
router.post("/comment/:id", async (req, res) => {
  try {
    const { userId, text } = req.body;
    
    // Comment karne wale user ka naam dhoondhna
    const user = await User.findOne({ uid: userId });
    const userName = user ? user.name : "Anonymous";

    const post = await Post.findById(req.params.id);
    post.comments.push({ user: userName, text }); // ID ki jagah direct naam save kar rahe hain simple dikhane ke liye
    await post.save();
    
    res.status(200).json(post);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// 5. Share a Post
router.put("/share/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    post.shares += 1;
    await post.save();
    res.status(200).json({ message: "Post shared!", shares: post.shares });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
