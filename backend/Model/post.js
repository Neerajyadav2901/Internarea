const mongoose = require("mongoose");
const PostSchema = new mongoose.Schema({
  user: { type: String, required: true },
  content: String,
  mediaUrl: String,
  mediaType: { type: String, enum: ['image', 'video', 'none'], default: 'none' },
  likes: [{ type: String }],
  comments: [{
    user: { type: String }, 
    text: String,
    createdAt: { type: Date, default: Date.now }
  }],
  shares: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});
module.exports = mongoose.model("Post", PostSchema);