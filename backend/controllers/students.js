import Class from "../models/class.js";
import Department from "../models/curricullum/Department.js";
import User from "../models/userModel.js";

export const createStudent = async (req, res) => {
  try {
    const { classId, schoolId, departmentId } = req.body;

    if (!classId) {
      return res.status(400).json({ message: "Please provide classId." });
    }

    if (req.user.classId || req.user.role === "student") {
      return res.status(400).json({ message: "You are already registered. go to your class." });
    }

    const classDoc = await Class.findById(classId);
    if (!classDoc) {
      return res.status(404).json({ message: "Class not found" });
    }

    const student = await User.findByIdAndUpdate(
      req.user._id,
      {
        role: "student",
        classId,
        departmentId: departmentId || null,
        schoolId: schoolId || req.user.schoolId || classDoc.schoolId || null,
      },
      { new: true },
    ).select("-password");

    res.status(201).json({ student, message: "student created successfully." });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET CLASS STUDENTS
export const getStudents = async (req, res) => {
  try {
    const { classId } = req.query;
    if (!classId)
      return res.status(400).json({
        message: "class ID is required",
      });

    // Institution users can only view rosters of classes in their own school
    if (req.user.schoolId) {
      const classDoc = await Class.findById(classId).select("schoolId");
      if (classDoc?.schoolId && classDoc.schoolId.toString() !== req.user.schoolId.toString()) {
        return res.status(403).json({ message: "This class belongs to a different school." });
      }
    }

    const students = await User.find({ role: "student", classId }).select("name email profile_img classId departmentId group isCoordinator");

    res.status(200).json({ success: true, students });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAllstudents = async (req, res) => {
  try {
    // Institution admins only see students whose account belongs to their school
    const filter = { role: "student" };
    if (req.user.schoolId) {
      filter.schoolId = req.user.schoolId;
    }

    const students = await User.find(filter)
      .select("name email profile_img classId departmentId group isCoordinator schoolId")
      .populate("classId", "name department")
      .populate("departmentId", "name code")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, students });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const adminCreateStudent = async (req, res) => {
  try {
    const { email, accountId, classId, departmentId } = req.body;

    if (req.user.role === "student") {
      return res.status(403).json({ message: "Access denied." });
    }

    if (!classId) {
      return res.status(400).json({ message: "classId is required" });
    }

    let user = null;
    if (accountId) {
      user = await User.findById(accountId);
    } else if (email) {
      user = await User.findOne({ email });
    }

    if (!user) {
      return res.status(404).json({ message: "User not found. The person must register an account first." });
    }

    // Institution admins can only enroll users and classes from their own school
    const schoolId = req.user.schoolId || null;
    if (schoolId) {
      if (user.schoolId && user.schoolId.toString() !== schoolId.toString()) {
        return res.status(403).json({ message: "This user belongs to a different school." });
      }

      const classDoc = await Class.findById(classId);
      if (!classDoc) {
        return res.status(404).json({ message: "Class not found" });
      }
      if (classDoc.schoolId && classDoc.schoolId.toString() !== schoolId.toString()) {
        return res.status(403).json({ message: "This class belongs to a different school." });
      }
      // Backfill the class's school if it was created before schoolId existed
      if (!classDoc.schoolId) {
        classDoc.schoolId = schoolId;
        await classDoc.save();
      }
    }

    if (user.classId || user.role === "student") {
      return res.status(400).json({ message: "This user is already registered as a student." });
    }

    // Resolve departmentId: explicit value wins, else match the class's department name within the school
    let resolvedDepartmentId = departmentId || null;
    if (!resolvedDepartmentId) {
      const classDoc = await Class.findById(classId).select("department schoolId");
      if (classDoc?.department) {
        const dept = await Department.findOne({ name: classDoc.department, schoolId: classDoc.schoolId || schoolId });
        resolvedDepartmentId = dept?._id || null;
      }
    }

    const student = await User.findByIdAndUpdate(
      user._id,
      {
        role: "student",
        classId,
        departmentId: resolvedDepartmentId,
        schoolId: schoolId || user.schoolId || null,
      },
      { new: true },
    ).select("-password");

    res.status(201).json({ message: "Student created successfully.", student });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const studentGetMe = async (req, res) => {
  try {
    const student = await User.findById(req.user._id)
      .select("name email profile_img role schoolId classId departmentId group isCoordinator")
      .populate("classId", "name department")
      .populate("departmentId", "name code")
      .populate("schoolId", "name code");

    res.status(200).json({ success: true, student });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};
