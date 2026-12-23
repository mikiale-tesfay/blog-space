import Class from "../models/class.js";
import Department from "../models/curricullum/Department.js";
import Group from "../models/groupModel.js";
import Quiz from "../models/quizModel.js";
import User from "../models/userModel.js";

export const createClass = async (req, res) => {
  try {
    const { departmentId, department, name } = req.body;
    if (!name || (!departmentId && !department)) {
      return res.status(400).json({ message: "please include name and department of the class" });
    }

    if (req.user.role === "student") {
      return res.status(403).json({ message: "sorry, You are not admin." });
    }

    // Resolve the department: prefer id, fall back to name lookup within the caller's school
    let deptDoc = null;
    if (departmentId) {
      deptDoc = await Department.findById(departmentId);
      if (!deptDoc) {
        return res.status(404).json({ message: "Department not found" });
      }
    } else if (department) {
      const deptFilter = req.user?.schoolId ? { schoolId: req.user.schoolId } : {};
      deptDoc = await Department.findOne({ name: department, ...deptFilter });
    }

    // Institution admins can only create classes under their own school's departments
    if (req.user?.schoolId && deptDoc?.schoolId && deptDoc.schoolId.toString() !== req.user.schoolId.toString()) {
      return res.status(403).json({ message: "This department belongs to a different school." });
    }

    const newClass = await Class.create({
      teacher: req.user?._id,
      department: deptDoc?.name || department,
      departmentId: deptDoc?._id || null,
      name,
      schoolId: req.user?.schoolId || deptDoc?.schoolId || null,
    });
    await newClass.populate("name");

    res.status(200).json({ message: "Class created successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// FOR TEACHER _ ALSO ADMIN
export const getClass = async (req, res) => {
  const { classId } = req.params;
  try {
    const classRoom = await Class.findById(classId).populate({
      path: "departmentId",
      populate: { path: "schoolId", select: "name code" },
    });

    res.status(200).json({ classRoom });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getMyClasses = async (req, res) => {
  try {
    const teacherId = req.user._id;

    if (!teacherId) {
      return res.status(404).json({ message: "Teacher ID Missing" });
    }

    const teacherProfile = await User.findById(teacherId).select("classes");
    // if (!teacherProfile || teacherProfile.role !== "teacher") {
    //   return res.status(404).json({ message: "Teacher profile not found" });
    // }

    const classes = await Class.find({ _id: { $in: teacherProfile.classes || [] } });

    res.status(200).json({ classes });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getClasses = async (req, res) => {
  try {
    // Scope to the caller's school when logged in, or an explicit ?schoolId= (registration).
    // Platform admin / anonymous callers get all classes.
    const schoolId = req.user?.schoolId || req.query.schoolId || null;
    const filter = schoolId ? { schoolId } : {};
    const classes = await Class.find(filter).populate("departmentId", "name code").sort({ createdAt: -1 });
    res.status(200).json({ classes });
  } catch (error) {
    console.log(error);
  }
};

// ******* GROUPS ******* //
export const createGroup = async (req, res) => {
  try {
    const { groupName, students } = req.body;
    const { classId, subjectId } = req.params;

    if (!subjectId) {
      return res.statut(400).json({ message: "subjectId is required." });
    }
    const group = await Group.create({
      name: groupName,
      classId,
      students,
      subjectId,
    });

    await User.updateMany({ _id: { $in: students } }, { $set: { group: group._id } });

    await group.populate({
      path: "students",
      select: "name email profile_img",
    });
    res.status(200).json({ message: "Group created successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getGroups = async (req, res) => {
  try {
    const { classId, subjectId } = req.params;
    const groups = await Group.find({ classId, subjectId }).populate({
      path: "students",
      select: "name email profile_img",
    });
    res.status(200).json({ groups });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const removeStudentFromGroup = async (req, res) => {
  try {
    const { groupId, studentId } = req.body;
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }
    group.students.pull(studentId);
    await group.save();

    await User.findByIdAndUpdate(studentId, { group: null });
    res.status(200).json({ message: "Student removed from group successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const addStudentsToGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { studentsIds } = req.body;

    if (!groupId) {
      return res.status(404).json({ message: "Group ID not found" });
    }

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    studentsIds.map((id) => {
      if (group.students.includes(id)) {
        return res.status(400).json({ message: "You are adding a student already in group" });
      }
    });

    await User.updateMany({ _id: { $in: studentsIds } }, { $set: { group: groupId } });
    group.students.push(studentsIds);
    await group.save();
    res.status(201).json({ message: "Student added to group successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteGroup = async (req, res) => {
  try {
    const { groupId } = req.params;

    const group = await Group.findById(groupId);

    await User.updateMany({ _id: { $in: group.students } }, { $set: { group: null } });

    await Group.findByIdAndDelete(groupId);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }
    res.status(200).json({ message: "Group deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// QUIZZES
export const createQuiz = async (req, res) => {
  try {
    const { classId } = req.params;
    const { subjectId, title, status, topicId, description, instructions, scheduleDate, duration, questions } = req.body;
    const quiz = await Quiz.create({
      classId,
      subjectId,
      createdBy: req.user._id,
      title,
      status,
      topicId: topicId ? topicId : null,
      description,
      instructions,
      scheduleDate,
      duration,
      questions,
    });
    res.status(201).json({ quiz });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getQuizzes = async (req, res) => {
  try {
    const { classId, subjectId } = req.params;
    const quizzes = await Quiz.find({ classId, subjectId }).populate("createdBy", "name email");
    res.status(200).json({ quizzes });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    const quiz = await Quiz.findById(quizId).populate("createdBy", "name email");
    res.status(200).json({ quiz });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteQuiz = async (req, res) => {
  try {
    const { classId, quizId } = req.params;
    const quiz = await Quiz.findOneAndDelete({ _id: quizId, classId });
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }
    res.status(200).json({ message: "Quiz deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};
