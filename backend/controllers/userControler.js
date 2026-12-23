// bcrypt, jwt, User
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import Class from "../models/class.js";
import Department from "../models/curricullum/Department.js";
import School from "../models/curricullum/SchoolModel.js";
import Subject from "../models/curricullum/Subject.js";

import { upload } from "../config/cloudinary.js";
import { cloudinary } from "../config/cloudinary.js";

/*@desc    Register new user
  @route   POST /api/users
  @access  Public */

export const getUsers = async (req, res) => {
  // Institution users see members of their own school plus unaffiliated accounts
  // (schoolId: null) they can enroll; admins are never listed. Platform admin sees all.
  const filter = req.user.schoolId ? { $or: [{ schoolId: req.user.schoolId }, { schoolId: null }], role: { $ne: "admin" } } : {};
  const users = await User.find(filter).select("-password");
  // Exclude password field

  if (!users) {
    return res.status(404).json({ msg: "No users found" });
  }
  res.json(users);
};

export const getUser = async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");

  // Exclude password field

  if (!user) {
    return res.status(404).json({ msg: "User not found" });
  }
  res.json(user);
};

export const registerUser = [
  upload.single("image"),
  async (req, res) => {
    try {
      const { name, email, password } = req.body;

      // 1. Validation
      if (!name || !email || !password) {
        return res.status(400).json({ msg: "All fields are required" });
      }

      // 2. Check if user exists
      const userExists = await User.findOne({ email });
      if (userExists) {
        return res.status(400).json({ msg: "User already exists" });
      }

      // 3. Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Upload the file to Cloudinary
      if (req.file) {
        const result = await cloudinary.uploader.upload(req.file?.path, {
          folder: "user_profiles", // Optional: organizes images in Cloudinary
        });
      }

      // 4. Create user
      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        profile_img: req.file
          ? {
              public_id: req.file?.filename,
              url: req.file?.path,
            }
          : null,
      });

      if (user) {
        res.status(201).json({
          _id: user.id,
          name: user.name,
          email: user.email,
          profile_img: user.profile_img,
          role: user.role,
          token: generateToken(user._id),
        });
      } else {
        res.status(400).json({ message: "Invalid user data" });
      }
    } catch (error) {
      console.error("Register Error:", error);
      res.status(500).json({ msg: "Server error" });
    }
  },
];

/*@desc    Authenticate a user
  @route   POST /api/users/login  
  @access  Public*/

export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  // 1. Check for user email - Find the user by email
  const user = await User.findOne({ email });

  // 2. compare the password
  if (user && (await bcrypt.compare(password, user.password))) {
    res.json({
      _id: user.id,
      name: user.name,
      email: user.email,
      profile_img: user.profile_img,
      token: generateToken(user._id),
      role: user.role,
      schoolId: user.schoolId,
      departmentId: user.departmentId,
    });
  } else {
    res.status(400).json({ msg: "Invalid credentials" });
  }
};

/*@desc    Get user data
  @route   GET /api/users/me
  @access  Private*/
export const getMe = async (req, res) => {
  res.status(200).json(req.user);
};

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

/*@desc    Register student or teacher with role + academic details
  @route   POST /api/users/register-role
  @access  Public */
export const registerWithRole = async (req, res) => {
  try {
    const { name, email, password, role, schoolId, departmentId, classId, subjectId, classes } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (!["student", "teacher"].includes(role)) {
      return res.status(400).json({ message: "Role must be student or teacher" });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Role-specific requirements validated before creating the user
    let classDoc = null;
    if (role === "student") {
      if (!classId) {
        return res.status(400).json({ message: "classId is required for students" });
      }
      classDoc = await Class.findById(classId);
      if (!classDoc) {
        return res.status(404).json({ message: "Class not found" });
      }
      if (schoolId && classDoc.schoolId && classDoc.schoolId.toString() !== schoolId) {
        return res.status(400).json({ message: "Class does not belong to the selected school" });
      }
    }

    if (role === "teacher") {
      if (!subjectId) {
        return res.status(400).json({ message: "subjectId is required for teachers" });
      }
      if (!classes || (Array.isArray(classes) && classes.length === 0)) {
        return res.status(400).json({ message: "Please select at least one class" });
      }

      // Validate subject and classes belong to the selected school
      const subjectDoc = await Subject.findById(subjectId);
      if (!subjectDoc) {
        return res.status(404).json({ message: "Subject not found" });
      }
      if (schoolId && subjectDoc.schoolId && subjectDoc.schoolId.toString() !== schoolId) {
        return res.status(400).json({ message: "Subject does not belong to the selected school" });
      }
      if (!subjectDoc.schoolId && subjectDoc.department) {
        const subjectDept = await Department.findById(subjectDoc.department);
        if (schoolId && subjectDept?.schoolId && subjectDept.schoolId.toString() !== schoolId) {
          return res.status(400).json({ message: "Subject does not belong to the selected school" });
        }
      }

      const classDocs = await Class.find({ _id: { $in: Array.isArray(classes) ? classes : [classes] } });
      for (const c of classDocs) {
        if (schoolId && c.schoolId && c.schoolId.toString() !== schoolId) {
          return res.status(400).json({ message: "One or more classes do not belong to the selected school" });
        }
      }
    }

    // Validate school -> department chain when provided
    if (departmentId) {
      const department = await Department.findById(departmentId);
      if (!department) {
        return res.status(404).json({ message: "Department not found" });
      }
      if (schoolId && department.schoolId && department.schoolId.toString() !== schoolId) {
        return res.status(400).json({ message: "Department does not belong to the selected school" });
      }
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      schoolId: schoolId || null,
      ...(role === "student" && {
        classId,
        departmentId: departmentId || null,
      }),
      ...(role === "teacher" && {
        subjectId,
        classes: Array.isArray(classes) ? classes : [classes],
      }),
    });

    res.status(201).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      profile_img: user.profile_img,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("Register with role error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/*@desc    Register an institution (school) + its admin
  @route   POST /api/users/register-institution
  @access  Public — school starts as pending until platform admin approves */
export const registerInstitution = async (req, res) => {
  try {
    const { institutionName, code, address, name, email, password } = req.body;

    if (!institutionName || !name || !email || !password) {
      return res.status(400).json({ message: "Institution name, your name, email and password are required" });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin",
    });

    const school = await School.create({
      name: institutionName,
      code,
      address,
      status: "pending",
      createdBy: user._id,
    });

    user.schoolId = school._id;
    await user.save();

    res.status(201).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      profile_img: user.profile_img,
      role: user.role,
      schoolId: school._id,
      schoolStatus: school.status,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("Register institution error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
