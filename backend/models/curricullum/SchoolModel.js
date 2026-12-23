import mongoose from "mongoose";

const schoolSchema = mongoose.Schema(
  {
    code: String,
    name: String,
    address: String,
    status: {
      type: String,
      enum: ["pending", "approved"],
      default: "pending",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);
const School = mongoose.model("School", schoolSchema);
export default School;
