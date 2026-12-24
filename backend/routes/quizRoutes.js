import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getMyQuizResult, getQuizSubmissions, gradeQuizSubmission, submitQuiz } from "../controllers/quizController.js";

const quizRoutes = express.Router();

quizRoutes.post("/:quizId/submit", protect, submitQuiz);
quizRoutes.get("/:quizId/result", protect, getMyQuizResult);
quizRoutes.get("/:quizId/submissions", protect, getQuizSubmissions);
quizRoutes.patch("/:quizId/submissions/:submissionId", protect, gradeQuizSubmission);

export default quizRoutes;
