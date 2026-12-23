import mongoose from "mongoose";

const subjectSchema = mongoose.Schema(
  {
    code: String,
    name: String,
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "School",
    },
    chapters: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Chapter",
      },
    ],
  },
  { timestamps: true },
);
const Subject = mongoose.model("Subject", subjectSchema);
export default Subject;
