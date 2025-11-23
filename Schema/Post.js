const mongoose = require("mongoose");


const FileSchema = new mongoose.Schema({
  url: { type: String, required: true },        // Cloudinary URL
  publicId: { type: String },                  // Cloudinary public_id (for deletion)
  mimeType: { type: String },                  // file type: image/video/audio
  size: { type: Number },                      // file size in bytes
});

const CommentSchema = new mongoose.Schema({
  commentedBy: { type: mongoose.Types.ObjectId, ref: "users", required: true },
  text: { type: String, required: true },
  commentedAt: { type: Date, default: Date.now },
  likes: { type: [String], default: [] },      // userIds who liked this comment
});

const PostSchema = new mongoose.Schema(
  {
    caption: { type: String, trim: true },      // post text
    files: { type: [FileSchema], default: [] }, // multiple files per post
    author: { type: mongoose.Types.ObjectId, ref: "users", required: true },
    userDetails: {                               // snapshot of author info
      name: { type: String },
      image: { type: String },                  // profile picture
      id: { type: mongoose.Types.ObjectId },
    },
    likes: { type: [String], default: [] },     // userIds who liked this post
    comments: { type: [CommentSchema], default: [] },
    isNewPost: { type: Boolean, default: false }, 
  },
  { timestamps: true }                           // createdAt & updatedAt
);

module.exports = mongoose.model("Post", PostSchema);
