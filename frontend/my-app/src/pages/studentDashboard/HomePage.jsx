import { API } from "@/api/Axios";
import { useAuthStore } from "@/store/useAuthStore";
import { BookOpen, ClipboardList, FileQuestion, MessageCircle, Users } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const CARDS = [
  {
    to: "/student-dashboard/courses",
    icon: BookOpen,
    title: "Courses",
    description: "Browse subjects, chapters and resources",
  },
  {
    to: "/student-dashboard/quizzes",
    icon: FileQuestion,
    title: "Quizzes",
    description: "Take quizzes and check your scores",
  },
  {
    to: "/student-dashboard/assessments",
    icon: ClipboardList,
    title: "Assessments",
    description: "Assignments and past exams",
  },
  {
    to: "/student-dashboard/messages",
    icon: MessageCircle,
    title: "Messages",
    description: "Chat with teachers and classmates",
  },
  {
    to: "/campus/community",
    icon: Users,
    title: "Community",
    description: "Posts, discussions and new releases",
  },
];

const HomePage = () => {
  const user = useAuthStore((s) => s.user);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const fetchStudent = async () => {
      try {
        const res = await API.get("/api/students/me");
        if (!cancelled) setStudent(res.data.student);
      } catch (error) {
        console.log(error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchStudent();
    return () => {
      cancelled = true;
    };
  }, []);

  const firstName = student?.name?.split(" ")[0] || user?.name?.split(" ")[0] || "there";
  const className = student?.classId?.name;
  const departmentName = student?.departmentId?.name;
  const schoolName = student?.schoolId?.name;

  return (
    <div className="min-h-screen px-4 py-8 md:px-8 max-w-6xl mx-auto">
      {/* Greeting */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Hi, {firstName}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {[className, departmentName, schoolName].filter(Boolean).join(" • ") || "Welcome back"}
        </p>
      </div>

      {/* My Group status */}
      <div className="mb-8 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <Users className="h-5 w-5 text-primary" />
        <div>
          <p className="text-sm font-medium text-slate-800">My Group</p>
          <p className="text-xs text-slate-500">
            {loading ? "Loading..." : student?.group ? "You're assigned to a group" : "Not assigned to a group yet"}
          </p>
        </div>
      </div>

      {/* Quick access cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map(({ to, icon, title, description }) => (
          <Link
            key={to}
            to={to}
            className="group flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-blue-300 hover:shadow-md"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-primary transition-colors group-hover:bg-blue-100">
              {React.createElement(icon, { className: "h-5 w-5" })}
            </span>
            <span>
              <span className="block text-base font-semibold text-slate-800 group-hover:text-blue-900">{title}</span>
              <span className="mt-0.5 block text-sm text-slate-500">{description}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default HomePage;
