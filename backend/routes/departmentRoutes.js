import express from "express";
import { optionalProtect, protect } from "../middleware/authMiddleware.js";
import { createDepartment, getAllDepartments, getDepartmentById } from "../controllers/departmentController.js";

const departmentRoutes = express.Router();

departmentRoutes.post("/", protect, createDepartment);
departmentRoutes.get("/", optionalProtect, getAllDepartments);
departmentRoutes.get("/:id", optionalProtect, getDepartmentById);

export default departmentRoutes;
