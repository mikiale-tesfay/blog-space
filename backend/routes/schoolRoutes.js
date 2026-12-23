import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { approveSchool, createSchool, getAllSchools, getAllSchoolsManage } from "../controllers/School.js";

const schoolRoutes = express.Router();

schoolRoutes.post("/", protect, createSchool);
schoolRoutes.get("/manage", protect, getAllSchoolsManage);
schoolRoutes.get("/", getAllSchools);
schoolRoutes.post("/:schoolId/approve", protect, approveSchool);

export default schoolRoutes;
