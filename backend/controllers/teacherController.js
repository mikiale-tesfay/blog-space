import Class from "../models/class.js";
import Department from "../models/curricullum/Department.js";
import Subject from "../models/curricullum/Subject.js";
import User from "../models/userModel.js";

export const createTeacher = async (req, res) => {
  try {
    const { subjectId, classes } = req.body;

    if (!subjectId) {
      return res.status(400).json({ message: "Subject is required to create teacher" });
    }

    if (!classes || (Array.isArray(classes) && classes.length === 0)) {
      return res.status(400).json({ message: "Please select your Classes." });
    }

    if (req.user.subjectId || req.user.role === "teacher") {
      return res.status(400).json({ message: "Teacher already existed" });
    }

    if (req.user.role !== "user") {
      return res.status(403).json({ message: `${req.user.role}s are not able to register as teacher.` });
    }

    const teacher = await User.findByIdAndUpdate(
      req.user._id,
      {
        role: "teacher",
        subjectId,
        classes: Array.isArray(classes) ? classes : [classes],
      },
      { new: true },
    ).select("-password");

    res.status(201).json({ message: "teacher created successfully.", teacher });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getTeachers = async (req, res) => {
  try {
    // Institution admins only see teachers whose account belongs to their school
    const filter = { role: "teacher" };
    if (req.user?.schoolId) {
      filter.schoolId = req.user.schoolId;
    }

    const teachers = await User.find(filter)
      .select("name email profile_img subjectId classes schoolId")
      .populate("subjectId", "name code")
      .populate("classes", "name department");

    res.status(200).json({ success: true, teachers });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getTeacher = async (req, res) => {
  try {
    const teacher = await User.findById(req.user._id)
      .select("name email profile_img role subjectId classes schoolId")
      .populate("subjectId", "name code")
      .populate("classes", "name department");

    res.status(200).json({ success: true, teacher });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const assignSubject = async (req, res) => {
  try {
    const { teacherId } = req.params;
    const { subjectId } = req.body;

    // Authorization
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Only admins can assign subjects.",
      });
    }

    const teacher = await User.findByIdAndUpdate(teacherId, { subjectId: subjectId });

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Subject assigned to teacher successfully",
    });
  } catch (error) {
    console.error("Error assigning subject:", error);
    res.status(500).json({
      success: false,
      message: "Server error while assigning subject",
      error: error.message,
    });
  }
};

export const getTeacherSubject = async (req, res) => {
  try {
    const teacher = await User.findById(req.user._id).select("subjectId classes").populate("subjectId", "name");

    res.status(200).json({
      success: true,
      teacher,
    });
  } catch (error) {
    console.error("Error assigning subject:", error);
    res.status(500).json({
      success: false,
      message: "Server error while assigning subject",
      error: error.message,
    });
  }
};

export const adminCreateTeacher = async (req, res) => {
  try {
    const { email, accountId, subjectId, classes } = req.body;

    if (req.user.role === "student") {
      return res.status(403).json({ message: "Access denied." });
    }

    if (!subjectId) {
      return res.status(400).json({ message: "subjectId is required" });
    }

    const classIds = Array.isArray(classes) ? classes : [classes];
    if (!classes || classIds.length === 0) {
      return res.status(400).json({ message: "Please select at least one class." });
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

    // Institution admins can only assign users, subjects and classes from their own school
    const schoolId = req.user.schoolId || null;
    if (schoolId) {
      if (user.schoolId && user.schoolId.toString() !== schoolId.toString()) {
        return res.status(403).json({ message: "This user belongs to a different school." });
      }

      const subjectDoc = await Subject.findById(subjectId);
      if (!subjectDoc) {
        return res.status(404).json({ message: "Subject not found" });
      }
      let subjectSchoolId = subjectDoc.schoolId;
      if (!subjectSchoolId && subjectDoc.department) {
        const dept = await Department.findById(subjectDoc.department);
        subjectSchoolId = dept?.schoolId || null;
      }
      if (subjectSchoolId && subjectSchoolId.toString() !== schoolId.toString()) {
        return res.status(403).json({ message: "This subject belongs to a different school." });
      }

      const classDocs = await Class.find({ _id: { $in: classIds } });
      for (const c of classDocs) {
        if (c.schoolId && c.schoolId.toString() !== schoolId.toString()) {
          return res.status(403).json({ message: "One or more classes belong to a different school." });
        }
        // Backfill the class's school if it was created before schoolId existed
        if (!c.schoolId) {
          c.schoolId = schoolId;
          await c.save();
        }
      }
    }

    if (user.subjectId || user.role === "teacher") {
      return res.status(400).json({ message: "This user is already registered as a teacher." });
    }

    const teacher = await User.findByIdAndUpdate(
      user._id,
      {
        role: "teacher",
        subjectId,
        classes: classIds,
        schoolId: schoolId || user.schoolId || null,
      },
      { new: true },
    ).select("-password");

    res.status(201).json({ message: "Teacher created successfully.", teacher });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};
