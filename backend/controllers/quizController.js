import Quiz from "../models/quizModel.js";

const QUESTION_POINTS = 1;

const autoGrade = (question, answer) => {
  if (question.type === "MCQ" || question.type === "TrueFalse") {
    const isCorrect = String(answer ?? "").trim() === String(question.correctAnswer ?? "").trim();
    return { isCorrect, score: isCorrect ? QUESTION_POINTS : 0 };
  }
  // ShortAnswer — graded manually by the teacher
  return { isCorrect: null, score: null };
};

const recomputeScore = (answers) => {
  const gradable = answers.filter((a) => a.score !== null && a.score !== undefined);
  const obtained = gradable.reduce((sum, a) => sum + (a.score || 0), 0);
  const total = answers.length * QUESTION_POINTS;
  return {
    obtained,
    total,
    percentage: total > 0 ? Math.round((obtained / total) * 100) : 0,
  };
};

// POST /api/quizzes/:quizId/submit — student submits answers { [questionId]: answer }
export const submitQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    const answerMap = req.body.answers || {};

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }
    if (quiz.status !== "Published") {
      return res.status(400).json({ message: "This quiz is not open for submissions." });
    }

    const studentId = req.user._id.toString();
    const alreadySubmitted = quiz.submissions.some((s) => s.studentId.toString() === studentId);
    if (alreadySubmitted) {
      return res.status(409).json({ message: "You have already submitted this quiz." });
    }

    const questionMap = new Map(quiz.questions.map((q) => [q._id.toString(), q]));

    const answers = Object.entries(answerMap)
      .map(([questionId, answer]) => {
        const question = questionMap.get(questionId);
        if (!question) return null;
        const { isCorrect, score } = autoGrade(question, answer);
        return {
          questionId: question._id,
          answer: String(answer ?? ""),
          isCorrect,
          score,
        };
      })
      .filter(Boolean);

    if (answers.length === 0) {
      return res.status(400).json({ message: "No valid answers provided." });
    }

    quiz.submissions.push({
      studentId: req.user._id,
      answers,
      score: recomputeScore(answers),
      status: "submitted",
      submittedAt: new Date(),
    });
    await quiz.save();

    const submission = quiz.submissions[quiz.submissions.length - 1];
    res.status(201).json({ message: "Quiz submitted successfully", submission });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/quizzes/:quizId/result — the caller's own submission
export const getMyQuizResult = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    const submission = quiz.submissions.find((s) => s.studentId.toString() === req.user._id.toString());
    if (!submission) {
      return res.status(404).json({ message: "No submission found for this quiz." });
    }

    res.status(200).json({ submission });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/quizzes/:quizId/submissions — teacher/admin view of all submissions
export const getQuizSubmissions = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId)
      .populate("submissions.studentId", "name email profile_img")
      .populate("createdBy", "name email");

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    // Only the quiz's creator or an admin can view submissions
    const isOwner = quiz.createdBy?._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "teacher") {
      return res.status(403).json({ message: "You are not allowed to view these submissions." });
    }

    res.status(200).json({ quiz, submissions: quiz.submissions });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/quizzes/:quizId/submissions/:submissionId — grade answers + feedback
export const gradeQuizSubmission = async (req, res) => {
  try {
    const { quizId, submissionId } = req.params;
    const { feedback, grades } = req.body; // grades: { [questionId]: { isCorrect, score } }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    const isOwner = quiz.createdBy?.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "You are not allowed to grade this submission." });
    }

    const submission = quiz.submissions.id(submissionId);
    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    if (grades && typeof grades === "object") {
      submission.answers.forEach((answer) => {
        const grade = grades[answer.questionId.toString()];
        if (grade) {
          if (grade.isCorrect !== undefined) answer.isCorrect = grade.isCorrect;
          if (grade.score !== undefined) answer.score = grade.score;
        }
      });
      submission.score = recomputeScore(submission.answers);
    }

    if (feedback !== undefined) submission.feedback = feedback;
    submission.status = "graded";
    submission.gradedAt = new Date();

    await quiz.save();
    res.status(200).json({ message: "Submission graded", submission });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};
