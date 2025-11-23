const express = require("express");
const router = express.Router();
const multer = require("multer");
const {createPost  , listNewsFeed , listUserPosts , updatePost } = require('../../Controllers/Posts/Posts')
const auth =require("../../middleware/auth")
const list = require("../../Controllers/Posts/listNewsFeed")
const postById =require('../../Controllers/Posts/postById')
const userById =require('../../Controllers/users/userById')
const {likePost} = require('../../Controllers/Posts/likePost')
const {unlike} =require('../../Controllers/Posts/likePost')
const commentPost = require('../../Controllers/Posts/commentPost')
const list1 = require("../../Controllers/users/listUser")
const uncomment = require("../../Controllers/Posts/uncomment")
const remove = require("../../Controllers/Posts/remove")







const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 1024 * 1024 * 200 } }); 



router.route("/:userId").post(auth, upload.array("media", 20), createPost);
router.get("/feed/:userId", auth, listNewsFeed);
router.get("/user/:userId", auth, listUserPosts);
router.put("/:postId", auth, updatePost);








router.route('/like')
  .put(auth,likePost)
router.route('/unlike')
  .put(auth, unlike)



router.route("/comment").put(auth,commentPost);
router.route("/uncomment").put(auth,uncomment);

router.route('/:postId').delete(remove)
//router.route("/:id").delete(deletePost).patch(updatePost);






router.param("userId",userById)
router.param("postId",postById)

module.exports=router