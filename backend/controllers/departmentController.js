import Class from "../models/class.js";
import Department from "../models/curricullum/Department.js";
import Subject from "../models/curricullum/Subject.js";

export const createDepartment = async (req, res) => {
  try {
    const { name, code, schoolId } = req.body;

    if (!name) {
      return res.status(400).json({ message: "please include name of the department" });
    }

    if (req.user.role === "student") {
      return res.status(403).json({ message: "sorry, You are not admin." });
    }

    // Institution admins can only create departments under their own school
    const effectiveSchoolId = req.user.schoolId || schoolId;

    const department = await Department.create({ name, code, schoolId: effectiveSchoolId });

    res.status(201).json({ message: "Department created successfully", department });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAllDepartments = async (req, res) => {
  try {
    const { schoolId } = req.query;

    if (!schoolId) {
      return res.status(404).json({ message: "Missing School Id. Please Include school Id to fetch departments." });
    }

    const filter = { schoolId };

    const departments = await Department.find(filter).populate("schoolId", "name code").sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: departments.length,
      departments,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/departments/:id — department detail with its classes and subjects
export const getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id).populate("schoolId", "name code");
    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }

    // // Institution admins can only view their own school's departments
    // if (req.user?.schoolId && department.schoolId && department.schoolId.toString() !== req.user.schoolId.toString()) {
    //   return res.status(403).json({ message: "This department belongs to a different school." });
    // }

    // Classes link via departmentId; legacy classes only have the department name string
    const classFilter = {
      $or: [{ departmentId: department._id }, { department: department.name, departmentId: null }],
    };
    if (department.schoolId) classFilter.schoolId = department.schoolId;

    const [classes, subjects] = await Promise.all([
      Class.find(classFilter).populate("departmentId", "name code").sort({ name: 1 }),
      Subject.find({ department: department._id }).populate("department", "name code").sort({ name: 1 }),
    ]);

    res.status(200).json({ success: true, department, classes, subjects });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};
