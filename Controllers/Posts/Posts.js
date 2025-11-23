const Post = require("../../Schema/Post");
const mongoose = require("mongoose");
const streamifier = require("streamifier");
const User = require("../../Schema/User");
const formidable = require("formidable");
const cloudinary = require("../../config/cloudinary");

function uploadBufferToCloudinary(
  buffer,
  originalName = "file",
  mimetype = ""
) {
  return new Promise((resolve, reject) => {
    if (!buffer) return reject(new Error("No file buffer provided"));

    const isVideo = mimetype.startsWith("video/");
    const resourceType = isVideo ? "video" : "image";

    const options = {
      resource_type: resourceType,
      folder: isVideo ? "posts/videos" : "posts/images",
      use_filename: true,
      unique_filename: true,
      overwrite: false,
    };

    const uploadStream = cloudinary.uploader.upload_stream(
      options,
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
}

//create post apis
const createPost = async (req, res) => {
  try {
    const authorId = req.user.id;
    console.log(req.user.id);
    const { caption } = req.body;
    if (!caption && (!req.files || req.files.length === 0)) {
      return res.status(400).json({ error: "Post must have text or media" });
    }

    const uploadedFiles = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadBufferToCloudinary(
          file.buffer,
          file.originalname,
          file.mimetype
        );
        uploadedFiles.push({
          url: result.secure_url,
          publicId: result.public_id,
          mimeType: file.mimetype,
          size: file.size,
        });
      }
    }

    const post = new Post({
      caption: caption || "",
      files: uploadedFiles,
      author: authorId,
      userDetails: {
        name: req.user.name,
        image: req.user.image,
        id: authorId,
      },
    });

    await post.save();
    res.status(201).json({ message: "Post created successfully", post });
  } catch (err) {
    console.error("Error creating post:", err);
    res.status(500).json({ error: err.message || "Server error" });
  }
};

const listNewsFeed = async (req, res) => {
  try {
    let page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 10;
    let skip = (page - 1) * limit;

    const totalPosts = await Post.countDocuments();
    const posts = await Post.find()
      .sort({ created: -1 })
      .skip(skip)
      .limit(limit)
      .populate("author", "_id name image")
      .populate("comments.commentedBy", "_id name image");

    return res.status(200).json({
      page,
      limit,
      totalPosts,
      totalPages: Math.ceil(totalPosts / limit),
      posts,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Could not retrieve posts" });
  }
};

const listUserPosts = async (req, res) => {
  try {
    let page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 10;
    let skip = (page - 1) * limit;

    const totalPosts = await Post.countDocuments({ author: req.profile._id });
    const posts = await Post.find({ author: req.profile._id })
      .sort({ created: -1 })
      .skip(skip)
      .limit(limit)
      .populate("author", "_id name image")
      .populate("comments.commentedBy", "_id name image");

    return res.status(200).json({
      page,
      limit,
      totalPosts,
      totalPages: Math.ceil(totalPosts / limit),
      posts,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Could not retrieve user's posts" });
  }
};

const likePost = async (req, res) => {};
const deletePost = async (req, res) => {};




const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    if (post.author.toString() !== req.auth.id) {
      return res
        .status(403)
        .json({ error: "You are not allowed to edit this post" });
    }
    if (req.body.caption) post.caption = req.body.caption;
    if (req.files && req.files.length > 0) {
      const uploadedMedia = [];
      for (const file of req.files) {
        const result = await uploadBufferToCloudinary(
          file.buffer,
          file.originalname,
          file.mimetype
        );
        uploadedMedia.push({
          url: result.secure_url,
          publicID: result.public_id,
          resource_type: file.mimetype.startsWith("video/") ? "video" : "image",
        });
      }
      post.media = uploadedMedia;
    }
    const updatedPost = await post.save();
    return res.status(200).json(updatedPost);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Could not update post" });
  }
};





module.exports = {
  createPost,
  listNewsFeed,
  listUserPosts,
  likePost,
  deletePost,
  updatePost,
};
