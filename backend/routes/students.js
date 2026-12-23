import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { createStudent, getStudents, studentGetMe, getAllstudents, adminCreateStudent } from "../controllers/students.js";

const studentsRouter = express.Router();

studentsRouter.get("/get-me", protect, studentGetMe);
studentsRouter.get("/all", protect, getAllstudents);
studentsRouter.post("/admin", protect, adminCreateStudent);
studentsRouter.post("/", protect, createStudent); //verify teacher
studentsRouter.get("/", protect, getStudents); //verify teacher

export default studentsRouter;
