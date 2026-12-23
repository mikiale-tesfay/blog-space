import Department from "../models/curricullum/Department.js";

export const createDepartment = async (req, res) => {
  try {
    const { name, code, schoolId } = req.body;

    if (!name) {
      return res.status(400).json({ message: "please include name of the department" });
    }

    if (req.user.role === "student") {
      return res.status(403).json({ message: "sorry, You are not admin." });
    }

    const department = await Department.create({ name, code, schoolId });

    res.status(201).json({ message: "Department created successfully", department });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAllDepartments = async (req, res) => {
  try {
    const { schoolId } = req.query;
    const filter = schoolId ? { schoolId } : {};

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
