import { API } from "@/api/Axios";
import QuizForm from "@/components/pages/QuizForm";
import { useSelectStore } from "@/store/store";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const TeacherHomePage = () => {
  const setClass = useSelectStore((s) => s.setClass);
  const [teacher, setTeacher] = useState(null);
  const [classes, setClasses] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeacher = async () => {
      try {
        setLoading(true);
        const res = await API.get("/api/teachers/me");
        setTeacher(res.data.teacher || {});
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchTeacher();
  }, []);

  // fetch Classes
  useEffect(() => {
    const getClasses = async () => {
      const res = await API.get("api/classes/teacher-classes");
      setClasses(res.data.classes || []);
    };
    getClasses();
  }, []);

  if (loading) return <div className="p-4 font-mono">Loading dashboard...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6 p-3">
      <div className="pb-4 border border-border rounded-xl p-4">
        <div className="mt-1 text-md">
          Welcome back, <span className="font-bold">Tr. {teacher?.accountId?.name}</span> 🙂
          <h2>Name: {teacher?.accountId?.name}</h2>
          <h2>Subject: {teacher?.accountId?.name}</h2>
          <h2>Active Class: {teacher?.accountId?.name}</h2>
        </div>
      </div>

      <h2 className="text-2xl font-bold">Classes</h2>
      {classes?.map((c) => (
        <div key={c._id} className="p-3 mb-2 bg-white border rounded-md border-border dark:bg-background">
          <Link onClick={() => setClass(c._id)} to={`/teacher-dashboard?class=${c._id}`}>
            <h2>Name: {c.name}</h2>
            <h2>{c.department}</h2>
            <p>{c._id}</p>
          </Link>
        </div>
      ))}
    </div>
  );
};

export default TeacherHomePage;
