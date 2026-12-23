import School from "../models/curricullum/SchoolModel.js";

export const createSchool = async (req, res) => {
  try {
    const { name, code, address } = req.body;

    if (!name) {
      return res.status(400).json({ message: "please include name of the school" });
    }

    if (req.user.role === "student") {
      return res.status(403).json({ message: "sorry, You are not admin." });
    }

    const school = await School.create({ name, code, address });

    res.status(201).json({ message: "School created successfully", school });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAllSchools = async (req, res) => {
  try {
    const schools = await School.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: schools.length,
      schools,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};
