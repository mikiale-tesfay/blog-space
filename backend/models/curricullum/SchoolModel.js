import mongoose from "mongoose";

const schoolSchema = mongoose.Schema(
  {
    code: String,
    name: String,
    address: String,
  },
  { timestamps: true },
);
const School = mongoose.model("School", schoolSchema);
export default School;
