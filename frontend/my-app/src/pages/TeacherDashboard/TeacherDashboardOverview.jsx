import { API } from "@/api/Axios";
import { Loader2, Plus, PlusCircle, UserPlus } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

const TeacherDashboardOverview = () => {
  const [searchParams] = useSearchParams();
  const classId = searchParams.get("class");

  const [classRoom, setClassRoom] = useState({});
  const [students, setStudents] = useState([]);
  const [loadingClass, setLoadingClass] = useState(false);
  const [fetchingStudents, setFetchingStudents] = useState(false);

  // fetch ClassRoom
  useEffect(() => {
    setLoadingClass(true);
    try {
      const getClass = async () => {
        const res = await API.get(`api/classes/${classId}`);
        setClassRoom(res.data.classRoom);
      };
      getClass();
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingClass(false);
    }
  }, [classId]);

  // fetch Students
  useEffect(() => {
    setFetchingStudents(true);
    try {
      const fetchStudents = async () => {
        const res = await API.get(`api/students?classId=${classId}`);
        setStudents(res.data.students || []);
        console.log(res.data);
      };
      fetchStudents();
    } catch (error) {
      console.error(error);
    } finally {
      setFetchingStudents(false);
    }
  }, [classId]);

  if (loadingClass)
    return (
      <div className="p-4 font-mono h-screen flex items-center justify-center flex-col">
        <Loader2 size={18} className="animate-spin" />
        Loading dashboard...
      </div>
    );

  return (
    <div className="relative min-h-screen mx-auto space-y-6 p-3">
      <div className="p-3 mb-2 bg-[#0a0a3f] border text-white rounded border-border dark:bg-background">
        <h2 className="text-xl font-bold">{classRoom.name}</h2>
        <h2>{classRoom.department}</h2>
        <p>{classRoom._id}</p>
      </div>

      <section className="space-y-2 mt-5">
        {!fetchingStudents &&
          students?.map((student) => (
            <div key={student._id} className="border p-3 rounded border-border">
              <h2 className="font-semibold">{student.accountId.name}</h2>
              <p className="text-gray-400 dark:text-gray-500">{student.accountId.email}</p>
            </div>
          ))}
      </section>

      <button className="absolute bottom-3 flex items-center gap-2 right-3 p-2 px-4 border border-border rounded bg-black text-white">
        <UserPlus size={18} /> Add Student
      </button>
    </div>
  );
};

export default TeacherDashboardOverview;
