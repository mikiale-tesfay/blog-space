import mongoose from "mongoose";

const savedPostSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      index: true,
    },
  },

  { timestamps: true },
);

savedPostSchema.index({ createdAt: -1, _id: -1 });

const SavedPost = mongoose.model("SavedPost", savedPostSchema);
export default SavedPost;
