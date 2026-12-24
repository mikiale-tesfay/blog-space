import { API } from "@/api/Axios";
import { AlertCircle, ArrowLeft, CheckCircle2, ChevronDown, ChevronUp, XCircle } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const QuizSubmissions = () => {
  const { quizId } = useParams();

  const [quiz, setQuiz] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [openSubmission, setOpenSubmission] = useState(null);
  const [gradeInputs, setGradeInputs] = useState({}); // { [submissionId]: { [questionId]: score, feedback } }
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await API.get(`/api/quizzes/${quizId}/submissions`);
        if (cancelled) return;
        setQuiz(res.data.quiz);
        setSubmissions(res.data.submissions || []);
      } catch (err) {
        console.error(err);
        if (!cancelled) setError(err.response?.data?.message || "Failed to load submissions");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [quizId]);

  const questionMap = new Map((quiz?.questions || []).map((q) => [q._id.toString(), q]));

  const initGradeInputs = (submission) => {
    if (gradeInputs[submission._id]) return gradeInputs[submission._id];
    const initial = { feedback: submission.feedback || "" };
    submission.answers?.forEach((a) => {
      if (a.isCorrect === null || a.isCorrect === undefined) {
        initial[a.questionId.toString()] = { score: a.score ?? 0, isCorrect: a.score > 0 };
      }
    });
    return initial;
  };

  const setGrade = (submissionId, questionId, field, value) => {
    setGradeInputs((prev) => {
      const current = prev[submissionId] || initGradeInputs(submissions.find((s) => s._id === submissionId));
      return {
        ...prev,
        [submissionId]: {
          ...current,
          [questionId]: { ...(current[questionId] || {}), [field]: value },
        },
      };
    });
  };

  const setFeedback = (submissionId, feedback) => {
    setGradeInputs((prev) => {
      const current = prev[submissionId] || initGradeInputs(submissions.find((s) => s._id === submissionId));
      return { ...prev, [submissionId]: { ...current, feedback } };
    });
  };

  const saveGrades = async (submission) => {
    const input = gradeInputs[submission._id] || initGradeInputs(submission);
    const grades = {};
    Object.entries(input).forEach(([key, val]) => {
      if (key === "feedback") return;
      if (val && typeof val === "object") grades[key] = val;
    });

    setSavingId(submission._id);
    try {
      await API.patch(`/api/quizzes/${quizId}/submissions/${submission._id}`, {
        feedback: input.feedback,
        grades: Object.keys(grades).length ? grades : undefined,
      });
      const res = await API.get(`/api/quizzes/${quizId}/submissions`);
      setSubmissions(res.data.submissions || []);
      setGradeInputs((prev) => {
        const next = { ...prev };
        delete next[submission._id];
        return next;
      });
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to save grades");
    } finally {
      setSavingId(null);
    }
  };

  if (isLoading) {
    return <p className="p-6 text-gray-500">Loading submissions...</p>;
  }

  if (error) {
    return (
      <div className="flex items-start max-w-lg gap-3 mx-auto my-8 border-l-4 card border-error">
        <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" />
        <p className="m-0 font-medium text-error">{error}</p>
      </div>
    );
  }

  const sorted = [...submissions].sort((a, b) => (b.score?.percentage || 0) - (a.score?.percentage || 0));

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/teacher-dashboard/quizzes" className="p-2 transition-colors rounded-lg hover:bg-gray-100" aria-label="Back to quizzes">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{quiz?.title} — Submissions</h1>
          <p className="text-sm text-gray-500">{submissions.length} submission{submissions.length === 1 ? "" : "s"}</p>
        </div>
      </div>

      {sorted.length === 0 ? (
        <p className="text-gray-500">No submissions yet.</p>
      ) : (
        <div className="space-y-3">
          {sorted.map((sub) => {
            const isOpen = openSubmission === sub._id;
            const input = gradeInputs[sub._id] || initGradeInputs(sub);
            const hasUngraded = sub.answers?.some((a) => a.isCorrect === null || a.isCorrect === undefined);

            return (
              <div key={sub._id} className="border rounded">
                <button
                  type="button"
                  onClick={() => setOpenSubmission(isOpen ? null : sub._id)}
                  className="flex items-center justify-between w-full p-4 text-left hover:bg-gray-50"
                >
                  <div>
                    <p className="font-semibold">{sub.studentId?.name || "Student"}</p>
                    <p className="text-sm text-gray-500">{sub.studentId?.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">{sub.score?.percentage ?? "—"}%</span>
                    <span className={`badge text-xs ${sub.status === "graded" ? "badge-success" : "badge-warning"}`}>{sub.status}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="p-4 border-t space-y-4">
                    {sub.answers?.map((answer) => {
                      const question = questionMap.get(answer.questionId?.toString());
                      const gradeKey = answer.questionId?.toString();
                      const isUngraded = answer.isCorrect === null || answer.isCorrect === undefined;
                      const gradeVal = input[gradeKey];

                      return (
                        <div key={answer.questionId} className="p-3 border rounded bg-muted/50">
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-sm font-medium flex-1">{question?.question}</p>
                            {answer.isCorrect === true && <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />}
                            {answer.isCorrect === false && <XCircle className="w-4 h-4 text-red-500 shrink-0" />}
                          </div>
                          <p className="mt-1 text-sm">
                            <span className="text-gray-500">Answer:</span> {answer.answer || <em className="text-gray-400">(blank)</em>}
                          </p>
                          {question?.correctAnswer && (
                            <p className="text-sm text-gray-500">
                              <span className="text-gray-500">Correct:</span> {question.correctAnswer}
                            </p>
                          )}

                          {/* Manual grading for ungraded (ShortAnswer) questions */}
                          {isUngraded && (
                            <div className="flex items-center gap-3 mt-2">
                              <label className="text-xs text-gray-500">Score:</label>
                              <input
                                type="number"
                                min="0"
                                max="1"
                                step="0.5"
                                value={gradeVal?.score ?? 0}
                                onChange={(e) => {
                                  const score = parseFloat(e.target.value) || 0;
                                  setGrade(sub._id, gradeKey, "score", score);
                                  setGrade(sub._id, gradeKey, "isCorrect", score > 0);
                                }}
                                className="w-16 px-2 py-1 border rounded text-sm"
                              />
                              <span className="text-xs text-gray-400">/ {question?.type === "ShortAnswer" ? 1 : 1} pts</span>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    <div>
                      <label className="block text-sm font-medium mb-1">Feedback</label>
                      <textarea
                        value={input.feedback || ""}
                        onChange={(e) => setFeedback(sub._id, e.target.value)}
                        rows={2}
                        placeholder="Feedback for the student..."
                        className="w-full px-3 py-2 border rounded text-sm"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button onClick={() => saveGrades(sub)} disabled={savingId === sub._id} className="btn btn-primary text-sm">
                        {savingId === sub._id ? "Saving..." : hasUngraded ? "Grade & Save" : "Save Feedback"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default QuizSubmissions;
