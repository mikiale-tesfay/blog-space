import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { createSchool, getAllSchools } from "../controllers/School.js";

const schoolRoutes = express.Router();

schoolRoutes.post("/", protect, createSchool);
schoolRoutes.get("/", getAllSchools);

export default schoolRoutes;
