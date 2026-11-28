import express from "express";
const postsRouter = express.Router();
import { protect } from "../middleware/authMiddleware.js";
import {
  getPosts,
  getSinglePost,
  getUserPosts,
  updatePost,
  deletePost,

  // added features
  getRecentPosts,
  createPost,
  getFollowingPosts,
  savePost,
  getSavedPosts,
} from "../controllers/postsController.js";
import { checkLikeStatus } from "../controllers/likesController.js";

// parent route: /api/posts
postsRouter.post("/", protect, createPost);
postsRouter.get("/", getPosts);

// Save Posts
postsRouter.post("/saved-posts", protect, savePost);
postsRouter.get("/saved-posts", protect, getSavedPosts);

postsRouter.get("/recent", getRecentPosts);
postsRouter.get("/following-posts", protect, getFollowingPosts);
postsRouter.post("/check-like-status", protect, checkLikeStatus);
postsRouter.get("/:id", getSinglePost);
postsRouter.get("/users/:id", getUserPosts);

postsRouter.put("/:id", protect, updatePost);
postsRouter.delete("/:id", protect, deletePost);

export default postsRouter;
