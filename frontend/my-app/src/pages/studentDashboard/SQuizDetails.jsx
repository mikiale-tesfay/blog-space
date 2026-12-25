import { API } from "@/api/Axios";
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Clock, Award, ArrowLeft, Send, Eye, RotateCcw, Check, CheckCircle, CheckCircle2 } from "lucide-react";

const SQuizDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [mySubmission, setMySubmission] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    (async () => {
      try {
        const res = await API.get(`/api/classes/class/quizzes/${id}`);
        setQuiz(res.data.quiz || null);
      } catch (err) {
        setError(err.response?.data?.message);
      } finally {
        setIsLoading(false);
      }
      // try {
      //   const res = await API.get(`/api/quizzes/${id}/result`);
      //   setMySubmission(res.data.submission || null);
      // } catch (err) {
      //   console.log(err);
      //   setError(err.response?.data?.message);
      // }
    })();
  }, [id]);

  const setAnswer = (qId, val) => setAnswers((p) => ({ ...p, [qId]: val }));

  const submit = async () => {
    const total = quiz?.questions?.length || 0;
    const done = Object.keys(answers).length;
    if (done < total && !window.confirm(`Answered ${done}/${total}. Submit anyway?`)) return;
    try {
      setIsSubmitting(true);
      const res = await API.post(`/api/quizzes/${id}/submit`, { answers });
      setMySubmission(res.data.submission);
      alert(`Submitted! Score: ${res.data.submission?.score?.percentage ?? "—"}%`);
      navigate("/student-dashboard/quizzes");
    } catch (err) {
      alert(err.response?.data?.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading)
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <DotLoader />
      </div>
    );

  if (error || !quiz)
    return (
      <div className="max-w-xl mx-auto my-12 p-6 text-center border-t-4 border-red-500 bg-white rounded shadow">
        <p className="text-red-600 font-medium">{error || "Quiz not found."}</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50"
        >
          <ArrowLeft className="w-4 h-4" /> Go Back
        </button>
      </div>
    );

  return (
    <>
      <nav className="w-full h-16 border-b border-border bg-white sticky top-0 z-40 flex items-center justify-between px-5">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-xs px-3 py-1.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-700"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to quizzes
        </button>
      </nav>
      <div className="md:flex gap-4 justify-between min-h-[calc(100vh-64px)]">
        <aside className="w-40 max-sm:hidden sticky top-16 border-r border-border"></aside>
        <aside className="flex-1 w-full p-4 max-sm:pb-15">
          <div className="flex-1 w-full">
            <div className="mb-8 p-4 h-40 rounded border border-border bg-gray-50">
              <div>
                <h1 className="text-xl font-bold tracking-tight">{quiz.title}</h1>
                {quiz.description && <p className="text-sm text-gray-600 mt-2 max-w-2xl">{quiz.description}</p>}
              </div>
              <div className="pl-5">
                <div className="flex items-center gap-2 mt-2 w-max shrink-0">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="font-bold">Time: {quiz.duration} Min</span>
                </div>
              </div>
            </div>

            {mySubmission && (
              <div className="mb-8 p-6 text-center bg-white border border-gray-200 rounded-lg">
                <Award className="w-10 h-10 mx-auto mb-3 text-yellow-500" />
                <h2 className="text-xl font-bold">Quiz Submitted</h2>
                <p className="mt-2 mb-1 text-3xl font-bold text-blue-600">{mySubmission.score?.percentage ?? "—"}%</p>
                <p className="text-sm text-gray-600">
                  {mySubmission.score?.obtained ?? 0} / {mySubmission.score?.total ?? 0} pts
                  {mySubmission.status === "graded" ? " • Graded" : " • Pending"}
                </p>
                {mySubmission.feedback && <p className="mt-3 text-sm text-gray-600">Feedback: {mySubmission.feedback}</p>}
              </div>
            )}

            {!mySubmission && (
              <div className="space-y-4">
                {quiz.questions?.map((q, i) => {
                  const answered = answers[q._id] !== undefined && answers[q._id] !== "";
                  const type = q.type?.toLowerCase();
                  return (
                    <div key={q._id} className={`p-3 rounded border-2 border-gray-200 ${answered ? "border-l-green-10" : ""}`}>
                      <h3 className="text-base font-semibold mb-4 flex items-start gap-2">
                        <span className="text-gray-400 font-mono text-sm">{i + 1}.</span>
                        <span>{q.questionText || q.question}</span>
                      </h3>

                      {type === "truefalse" && (
                        <div className="flex gap-3">
                          {["True", "False"].map((opt) => {
                            const sel = answers[q._id] === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setAnswer(q._id, opt)}
                                className={`px-4 py-1 rounded font-medium ${sel ? "bg-cyan-600 text-white" : "bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-800"}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {q.type === "MCQ" && (
                        <div className="grid grid-cols-1 gap-2.5 mt-2">
                          {(q.options || q.choices || []).map((choice, i) => {
                            const isSelected = answers[q._id] === choice;
                            return (
                              <button
                                key={i}
                                type="button"
                                onClick={() => setAnswer(q._id, choice)}
                                className={`flex gap-1 items-center text-left justify-start px-4 py-3 rounded w-full font-medium border ${
                                  isSelected ? "shadow-sm border-green-700 text-green-700 bg-green-50" : "bg-muted border border-border text-text"
                                }`}
                              >
                                <div
                                  className={`w-4 h-4 rounded-full border flex items-center justify-center mr-3 shrink-0 ${
                                    isSelected ? "border-green-600 bg-muted" : ""
                                  }`}
                                >
                                  {isSelected && <div className="w-2 h-2 rounded-full bg-green-600" />}
                                </div>
                                <span className="leading-snug">{choice}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {type === "shortanswer" && (
                        <textarea
                          rows={1}
                          placeholder="Type your answer..."
                          className="border-b border-gray-300 w-full p-2 pl-0 resize-y bg-white focus:outline-none"
                          value={answers[q._id] || ""}
                          onChange={(e) => setAnswer(q._id, e.target.value)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {!mySubmission && (
              <div className="mt-10 md:hidden pt-6 border-t border-gray-200 flex justify-end">
                <button
                  onClick={submit}
                  disabled={isSubmitting}
                  className="px-8 py-3 rounded bg-cyan-600 hover:bg-cyan-700 text-white font-semibold shadow-md flex items-center gap-2 w-full sm:w-auto justify-center disabled:opacity-50"
                >
                  {isSubmitting ? (
                    "Submitting..."
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Submit Quiz
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </aside>

        <aside
          className="
    md:w-80 md:p-3 md:border-l md:sticky md:top-16 md:max-h-[calc(100vh-64px)] md:overflow-y-auto
    max-md:fixed max-md:bottom-0 max-md:left-0 max-md:right-0 max-md:z-40
    max-md:shadow-[0_-4px_12px_rgba(0,0,0,0.08)] max-md:rounded-t-xl
    border-gray-200 bg-white
  "
        >
          <QuizSidebar quiz={quiz} answers={answers} onSubmit={submit} />
        </aside>
      </div>
    </>
  );
};

import { ChevronUp } from "lucide-react";
import DotLoader from "@/components/Loaders/DotLoader";
function QuizSidebar({ quiz, answers, onSubmit }) {
  const [expanded, setExpanded] = useState(false); // collapsed by default
  const questions = quiz?.questions || [];
  const answeredCount = questions.filter((q) => answers[q._id] !== undefined && answers[q._id] !== "").length;

  return (
    <div className="bg-white h-full text-sm text-gray-800 flex flex-col justify-between">
      {/* ── Mobile header (tap to toggle) ── */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="md:hidden flex items-center justify-between w-full px-4 py-3 border-t border-gray-200 bg-white"
      >
        <span className="text-sm font-medium text-gray-800">
          Questions Answered{" "}
          <span className="font-bold text-green-600">
            {answeredCount}/{questions.length}
          </span>
        </span>
        <ChevronUp className={`w-5 h-5 text-gray-600 transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} />
      </button>

      {/* ── Collapsible body ── */}
      <div
        className={`
          flex flex-col flex-1 overflow-hidden transition-[max-height] duration-300 ease-in-out
          ${expanded ? "max-h-[70vh]" : "max-h-0"} 
          md:max-h-none md:overflow-visible
        `}
      >
        {/* Timer (desktop only) */}
        <div className="hidden md:flex items-center justify-center border border-gray-300 bg-gray-50 px-3 py-3 mb-6 h-32">
          <span className="text-3xl font-semibold tabular-nums text-gray-900">{quiz?.duration ?? 0}:00</span>
        </div>

        <div className="flex-1 overflow-y-auto px-3">
          <div className="text-[11px] uppercase max-sm:hidden tracking-wide font-semibold text-gray-500 border-b border-gray-200 pb-1.5 mb-2.5">
            Questions ({answeredCount}/{questions.length})
          </div>

          <div className="grid grid-cols-6 gap-1.5 mb-6">
            {questions.map((q, i) => {
              const answered = answers[q._id] !== undefined && answers[q._id] !== "";
              return (
                <button
                  key={q._id}
                  type="button"
                  className={`flex items-center rounded justify-center py-2 aspect-square text-[13px] font-medium tabular-nums border ${
                    answered ? "bg-green-600 border-green-600 text-white" : "bg-gray-100 border-gray-300 text-gray-800 hover:bg-gray-200"
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2.5 p-3 pt-0">
          <button
            type="button"
            onClick={onSubmit}
            className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-medium bg-gray-900 border border-gray-900 text-white hover:bg-gray-800"
          >
            <Send size={15} /> Submit quiz
          </button>
        </div>
      </div>
    </div>
  );
}

export default SQuizDetails;
