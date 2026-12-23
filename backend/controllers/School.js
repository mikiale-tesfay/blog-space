import School from "../models/curricullum/SchoolModel.js";

// POST /api/schools — platform admin manually creates an approved school
export const createSchool = async (req, res) => {
  try {
    const { name, code, address } = req.body;

    if (!name) {
      return res.status(400).json({ message: "please include name of the school" });
    }

    if (req.user.role !== "admin" || req.user.schoolId) {
      return res.status(403).json({ message: "Only the platform admin can create schools" });
    }

    const school = await School.create({
      name,
      code,
      address,
      status: "approved",
      createdBy: req.user._id,
    });

    res.status(201).json({ message: "School created successfully", school });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/schools — public list, approved schools only (used by registration)
export const getAllSchools = async (req, res) => {
  try {
    const schools = await School.find({ status: "approved" }).sort({ createdAt: -1 });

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

// GET /api/schools/manage — all schools incl. pending (admin dashboard)
export const getAllSchoolsManage = async (req, res) => {
  try {
    // Institution admins only see their own school; platform admin sees all
    const filter = req.user.schoolId ? { _id: req.user.schoolId } : {};
    const schools = await School.find(filter).populate("createdBy", "name email").sort({ createdAt: -1 });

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

// POST /api/schools/:schoolId/approve — platform admin only (admin with no schoolId)
export const approveSchool = async (req, res) => {
  try {
    const { schoolId } = req.params;

    if (req.user.role !== "admin" || req.user.schoolId) {
      return res.status(403).json({ message: "Only the platform admin can approve schools" });
    }

    const school = await School.findByIdAndUpdate(schoolId, { status: "approved" }, { new: true });

    if (!school) {
      return res.status(404).json({ message: "School not found" });
    }

    res.status(200).json({ message: "School approved successfully", school });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};
