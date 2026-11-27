import mongoose from "mongoose";

const classSchema = mongoose.Schema(
  {
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      required: true,
    },

    name: String,
    department: String,
  },
  { timestamps: true },
);
const Class = mongoose.model("Class", classSchema);
export default Class;

/*
  const classSchema = new mongoose.Schema({
    name: {
      type: String,
      required: true,
      trim: true
    },
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    description: String,
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    subjects: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject"
    }],
    students: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }],
    academicYear: String,
    isActive: {
      type: Boolean,
      default: true
    }
  }, { timestamps: true });
*/
