import { API } from "@/api/Axios";
import { useSelectStore } from "@/store/store";
import { Loader2, Users } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ClassRequired from "./ClassRequired";

const TeacherDashboardOverview = () => {
  const classId = useSelectStore((s) => s.selectedClass);

  const [classRoom, setClassRoom] = useState({});
  const [students, setStudents] = useState([]);
  const [loadingClass, setLoadingClass] = useState(false);
  const [fetchingStudents, setFetchingStudents] = useState(false);

  // fetch ClassRoom
  useEffect(() => {
    if (!classId) return;
    setLoadingClass(true);
    const getClass = async () => {
      try {
        const res = await API.get(`/api/classes/${classId}`);
        setClassRoom(res.data.classRoom);
      } catch (error) {
        console.error(error);
      } finally {
        setLoadingClass(false);
      }
    };
    getClass();
  }, [classId]);

  // fetch Students
  useEffect(() => {
    if (!classId) return;
    setFetchingStudents(true);
    const fetchStudents = async () => {
      try {
        const res = await API.get(`/api/students?classId=${classId}`);
        setStudents(res.data.students || []);
      } catch (error) {
        console.error(error);
      } finally {
        setFetchingStudents(false);
      }
    };
    fetchStudents();
  }, [classId]);

  if (!classId) return <ClassRequired />;

  if (loadingClass)
    return (
      <div className="p-4 font-mono h-screen flex items-center justify-center flex-col">
        <Loader2 size={18} className="animate-spin" />
        Loading dashboard...
      </div>
    );

  return (
    <div className="relative min-h-screen mx-auto space-y-6 p-3">
      <div className="flex items-start justify-between p-3 mb-2 bg-[#0a0a3f] border text-white rounded border-border dark:bg-background">
        <div>
          <h2 className="text-xl font-bold">{classRoom?.name}</h2>
          <h2>{classRoom?.department || classRoom?.departmentId?.name}</h2>
        </div>
        <Link to="/teacher/select" className="px-3 py-1.5 text-sm border border-white/30 rounded hover:bg-white/10">
          Switch class
        </Link>
      </div>

      <section className="space-y-2 mt-5">
        <h3 className="flex items-center gap-2 font-semibold">
          <Users size={18} /> Students ({students.length})
        </h3>
        {fetchingStudents ? (
          <p className="text-gray-400">Loading students...</p>
        ) : students.length === 0 ? (
          <p className="text-gray-400">No students enrolled in this class yet.</p>
        ) : (
          students.map((student) => (
            <div key={student._id} className="border p-3 rounded border-border">
              <h2 className="font-semibold">{student.name}</h2>
              <p className="text-gray-400 dark:text-gray-500">{student.email}</p>
            </div>
          ))
        )}
      </section>
    </div>
  );
};

export default TeacherDashboardOverview;
