import { API } from "@/api/Axios";
import ClassRequired from "@/pages/TeacherDashboard/ClassRequired";
import { useTeacherClass } from "@/pages/TeacherDashboard/useTeacherClass";
import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import QuestionsStep from "./QuestionsStep";
import ReviewStep from "./ReviewStep";
import SettingsStep from "./SettingsStep";
import QuestionList from "./QuestionsList";
import { X } from "lucide-react";
import QuizTopbar from "./QuizTopbar";

const STEPS = [
  { key: "settings", label: "Settings" },
  { key: "questions", label: "Questions" },
  { key: "review", label: "Review" },
];

const emptySettings = {
  title: "",
  description: "",
  topic: "",
  duration: 30,
  scheduleDate: "",
  instructions: "",
};

const QuizWizard = ({ classId: propClassId, subjectId: propSubjectId, onDone }) => {
  const [searchParams] = useSearchParams();
  const { classId: ctxClassId, subjectId: ctxSubjectId } = useTeacherClass();
  const classId = propClassId || searchParams.get("classId") || ctxClassId;
  const subjectId = propSubjectId || searchParams.get("subjectId") || ctxSubjectId;
  const navigate = useNavigate();

  const [editIndex, setEditIndex] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [step, setStep] = useState(0);
  const [settings, setSettings] = useState(emptySettings);
  const [questions, setQuestions] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const finish = () => {
    if (onDone) return onDone();
    navigate("/teacher-dashboard/quizzes");
  };

  const updateSettings = (patch) => setSettings((s) => ({ ...s, ...patch }));

  const canProceed = () => {
    if (step === 0) return settings.title.trim().length > 0;
    return true; // questions may be empty — draft-only
  };

  const handleSubmit = async (statusType) => {
    if (!settings.title.trim()) return alert("Quiz title is required");
    if (statusType === "Published" && questions.length === 0) {
      return alert("Cannot publish a quiz with no questions. Add questions or save as Draft.");
    }
    setIsSubmitting(true);

    try {
      await API.post(`/api/classes/${classId}/quizzes`, {
        subjectId,
        title: settings.title.trim(),
        description: settings.description.trim(),
        topic: settings.topic.trim(),
        status: statusType,
        duration: Number(settings.duration) || 30,
        scheduleDate: settings.scheduleDate ? new Date(settings.scheduleDate) : new Date(),
        instructions: settings.instructions
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        questions,
      });

      alert(`Quiz ${statusType === "Published" ? "published" : "saved as draft"}!`);
      setSettings(emptySettings);
      setQuestions([]);
      setStep(0);
      finish();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Failed to save quiz.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (i) => {
    setEditIndex(i);
    setStep(1); // jump to the questions step so the builder loads it
    setSidebarOpen(false); // close drawer on mobile
  };

  const handleMove = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= questions.length) return;
    const next = [...questions];
    [next[i], next[j]] = [next[j], next[i]];
    setQuestions(next);
  };

  const handleRemove = (i) => {
    setQuestions(questions.filter((_, idx) => idx !== i));
    setEditIndex((cur) => (cur === null ? null : cur === i ? null : cur > i ? cur - 1 : cur));
  };

  if (!classId) {
    return <ClassRequired />;
  }

  return (
    <div className="md:flex items-start">
      {/* Mobile backdrop */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar — question list drawer on mobile, static panel on md+ */}
      <nav
        className={`pb-3 bg-gray-100 px-3 pt-5 w-72 h-screen flex-col justify-between gap-2 border-border fixed inset-y-0 left-0 z-50 border-r transition-transform duration-200 md:translate-x-0 md:w-90 md:sticky md:top-0 md:z-40 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold uppercase tracking-wide text-gray-400 px-2 pt-1 mb-3">Questions ({questions?.length})</div>
          <button type="button" className="md:hidden p-1 text-gray-500" onClick={() => setSidebarOpen(false)} aria-label="Close questions panel">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 h-full overflow-y-auto no-scrollbar max-h-[92%]">
          {questions?.length < 1 ? (
            <div className="bg-white/60 rounded-xl h-full w-full flex items-center justify-center">
              <p>No questions yet.</p>
            </div>
          ) : (
            <QuestionList questions={questions} onMove={handleMove} onEdit={handleEdit} onRemove={handleRemove} />
          )}
        </div>
        <button
          type="button"
          onClick={() => navigate("/teacher-dashboard/quizzes")}
          className="hidden md:block mt-auto px-3 py-2 text-sm text-gray-400 hover:text-gray-600"
        >
          ✕ Exit builder
        </button>
      </nav>

      <div className="w-full mx-auto min-w-0">
        {/* Top bar — step navigation */}
        <QuizTopbar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          STEPS={STEPS}
          canProceed={canProceed}
          step={step}
          setStep={setStep}
          isSubmitting={isSubmitting}
          questions={questions}
          handleSubmit={handleSubmit}
        />
        {/* Step content */}
        <div className="py-4 px-3">
          {step === 0 && <SettingsStep settings={settings} onChange={updateSettings} />}
          {step === 1 && <QuestionsStep questions={questions} setQuestions={setQuestions} editIndex={editIndex} setEditIndex={setEditIndex} />}
          {step === 2 && <ReviewStep settings={settings} questions={questions} />}
        </div>
      </div>
    </div>
  );
};

export default QuizWizard;
