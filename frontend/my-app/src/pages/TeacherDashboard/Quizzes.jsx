import { API } from "@/api/Axios";
import QuizForm from "@/components/pages/QuizForm";
import { BookOpen, Plus, Trash2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ClassRequired from "./ClassRequired";
import { useTeacherClass } from "./useTeacherClass";
import DotLoader from "@/components/Loaders/DotLoader";

const Quizzes = () => {
  const { classId, subjectId } = useTeacherClass();
  const [quizzes, setQuizzes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!classId || !subjectId) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const res = await API.get(`/api/classes/${classId}/quizzes/${subjectId}`);
        if (!cancelled) setQuizzes(res.data.quizzes || []);
      } catch (error) {
        console.log(error);
        if (!cancelled) setError(error.response?.data?.message || "Failed to load quizzes");
      } finally {
        setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [classId, subjectId, reloadKey]);

  const refresh = () => setReloadKey((k) => k + 1);

  const handleDelete = async (quizId) => {
    if (!window.confirm("Delete this quiz?")) return;
    try {
      await API.delete(`/api/classes/${classId}/quizzes/${quizId}`);
      refresh();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Failed to delete quiz");
    }
  };

  if (!loading && !classId) {
    return <ClassRequired />;
  }

  if (showForm) {
    return (
      <QuizForm
        classId={classId}
        subjectId={subjectId}
        onDone={() => {
          setShowForm(false);
          refresh();
        }}
      />
    );
  }

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <DotLoader />
      </div>
    );
  }

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Quizzes</h1>
        <button onClick={() => setShowForm(true)} className="btn btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Create Quiz
        </button>
      </div>

      {error && (
        <div className="p-2 mb-4 border border-red-300 bg-red-50 max-w-md">
          <span className="text-sm">{error}</span>
        </div>
      )}

      {!loading && quizzes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-gray-500">
          <BookOpen size={40} className="mb-3" />
          <p className="text-lg font-semibold italic">No quizzes yet</p>
          <p className="text-sm mt-1">Create your first quiz to assess your class.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {quizzes.map((quiz) => (
            <div key={quiz._id} className="flex items-start justify-between p-4 border rounded bg-muted/50">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold">{quiz.title}</h3>
                  <span className={`badge text-xs ${quiz.status === "Published" ? "badge-success" : "badge-warning"}`}>{quiz.status}</span>
                </div>
                {quiz.topic && <p className="text-sm text-gray-500 mt-1">Topic: {quiz.topic}</p>}
                {quiz.description && <p className="text-sm text-foreground/70 mt-1">{quiz.description}</p>}
                <p className="text-xs text-gray-400 mt-2">
                  {quiz.questions?.length || 0} questions • {quiz.scheduleDate ? new Date(quiz.scheduleDate).toLocaleDateString() : ""}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link to={`/teacher-dashboard/quizzes/${quiz._id}/submissions`} className="px-3 py-1.5 text-sm border rounded hover:bg-gray-100">
                  Submissions
                </Link>
                <button
                  onClick={() => handleDelete(quiz._id)}
                  className="p-2 text-error hover:bg-error/10 rounded transition-colors"
                  title="Delete quiz"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Quizzes;
