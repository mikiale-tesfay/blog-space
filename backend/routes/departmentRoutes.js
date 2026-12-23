import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { createDepartment, getAllDepartments } from "../controllers/departmentController.js";

const departmentRoutes = express.Router();

departmentRoutes.post("/", protect, createDepartment);
departmentRoutes.get("/", getAllDepartments);

export default departmentRoutes;
