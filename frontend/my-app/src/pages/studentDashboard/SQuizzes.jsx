import { API } from "@/api/Axios";
import React, { useEffect, useState, useCallback } from "react";
import { ArrowLeft, AlertCircle, RefreshCw } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import SubjectPicker from "./SubjectPicker";

const SQuizzes = () => {
  const { subjectId: paramSubjectId } = useParams();
  const [searchParams] = useSearchParams();
  const subjectId = searchParams.get("subject") || paramSubjectId;
  const [quizzes, setQuizzes] = useState([]);
  const [student, setStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const classId = student?.classId?._id;

  const getStudent = useCallback(async () => {
    try {
      const res = await API.get(`/api/students/me`);
      setStudent(res.data.student || {});
    } catch (err) {
      console.error("Error fetching student profile:", err);
      setError("Failed to load profile data.");
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    getStudent();
  }, [getStudent]);

  const getQuizzes = useCallback(async () => {
    if (!classId || !subjectId) return;
    try {
      setIsLoading(true);
      setError(null);
      const res = await API.get(`/api/classes/${classId}/quizzes/${subjectId}`);
      const publishedOnly = (res.data.quizzes || []).filter((quiz) => quiz.status === "Published");
      setQuizzes(publishedOnly);
    } catch (err) {
      console.error("Error fetching quizzes:", err);
      setError("Failed to load assigned quizzes.");
    } finally {
      setIsLoading(false);
    }
  }, [classId, subjectId]);

  useEffect(() => {
    getQuizzes();
  }, [getQuizzes]);

  const hasSubmitted = (quiz) => {
    if (!student?._id || !quiz.submissions) return false;
    return quiz.submissions.some((sub) => (sub.studentId?._id || sub.studentId) === student._id);
  };

  // No subject selected — show the subject picker
  if (!subjectId) {
    return <SubjectPicker section="quizzes" title="Quizzes" />;
  }

  // Error
  if (error && !isLoading) {
    return (
      <div className="max-w-xl mx-auto px-6 py-12">
        <div className="flex items-start gap-3 p-4 border border-red-300 rounded bg-red-50">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-base font-medium text-red-700">{error}</p>
            <button
              onClick={() => {
                setError(null);
                getStudent();
              }}
              className="mt-2 inline-flex items-center gap-1.5 text-base font-medium text-red-700 hover:underline"
            >
              <RefreshCw className="w-4 h-4" />
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-10">
        <h1 className="text-2xl font-semibold tracking-tight">Quizzes</h1>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="space-y-6" aria-busy="true" aria-live="polite">
          <span className="sr-only">Loading quizzes...</span>
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse space-y-3 pb-6 border-b border-gray-200">
              <div className="h-5 bg-gray-200 rounded w-1/3" />
              <div className="h-4 bg-gray-100 rounded w-2/3" />
              <div className="h-4 bg-gray-100 rounded w-1/4" />
            </div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!isLoading && quizzes.length === 0 && !error && (
        <div className="py-16 text-center">
          <p className="text-lg font-medium">All caught up</p>
          <p className="mt-2 text-base text-gray-600">No pending quizzes for this subject right now.</p>
          <Link to="/student-dashboard/quizzes" className="mt-6 inline-block text-base font-medium text-blue-700 hover:underline">
            Browse other subjects
          </Link>
        </div>
      )}

      {/* List — simple divided rows, no boxes, no colors */}
      {!isLoading && quizzes.length > 0 && (
        <ul className="">
          {quizzes.map((quiz) => {
            const submitted = hasSubmitted(quiz);
            const questionCount = quiz.questions?.length ?? 0;
            const scheduled = quiz.scheduleDate ? new Date(quiz.scheduleDate) : null;

            return (
              <li key={quiz._id} className="border-b border-border py-6 first:border-t">
                <div className="flex items-start justify-between gap-6">
                  {/* Left: text */}
                  <div className="min-w-0 flex-1">
                    <h2 className="text-xl font-semibold leading-snug truncate">{quiz.title}</h2>

                    {quiz.description && <p className="mt-2 text-base leading-relaxed text-gray-600 line-clamp-2">{quiz.description}</p>}

                    <p className="mt-3 text-base text-gray-600">
                      {quiz.createdBy?.name || "Teacher"}
                      {" · "}
                      {quiz.duration} min
                      {" · "}
                      {questionCount} {questionCount === 1 ? "question" : "questions"}
                      {" · "}
                      {scheduled
                        ? scheduled.toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "Immediate"}
                    </p>

                    {submitted && <p className="mt-1 text-base text-gray-500">Completed</p>}
                  </div>

                  {/* Right: action */}
                  <div className="shrink-0 pt-1">
                    <Link
                      to={`/quizzes/${quiz._id}`}
                      className={
                        submitted
                          ? "inline-block px-4 py-1 text-base font-medium text-gray-700 border border-gray-300 rounded hover:bg-gray-50"
                          : "inline-block px-4 py-1 text-base font-medium text-white bg-green-800 rounded hover:bg-green-700"
                      }
                      aria-label={submitted ? `Review quiz: ${quiz.title}` : `Start quiz: ${quiz.title}`}
                    >
                      {submitted ? "Review Quiz" : "Start Quiz"}
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default SQuizzes;
