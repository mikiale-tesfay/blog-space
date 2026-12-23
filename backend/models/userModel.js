import mongoose from "mongoose";

const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "please add a name"],
    },
    email: {
      type: String,
      required: [true, "email is required"],
      unique: true,
    },
    password: {
      type: String,
      required: [true, "password is required"],
    },
    profile_img: {
      public_id: { type: String },
      url: { type: String },
    },
    role: {
      type: String,
      enum: ["user", "student", "teacher", "admin", "staff"],
      default: "user",
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "School",
      default: null,
    },

    // Student-only fields — only set when role === "student"
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      default: null,
    },
    isCoordinator: {
      type: Boolean,
      default: false,
    },

    // Teacher-only fields — only set when role === "teacher"
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
    },
    classes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Class",
      },
    ],

    followers: Number,
    followings: Number,
  },
  { timestamps: true },
);

// Role-conditional requirements: academic fields are only meaningful for their role
userSchema.pre("validate", function () {
  if (this.role === "student" && !this.classId) {
    this.invalidate("classId", "classId is required for students");
  }
  if (this.role === "teacher" && !this.subjectId) {
    this.invalidate("subjectId", "subjectId is required for teachers");
  }
});

const User = mongoose.model("User", userSchema);
export default User;
