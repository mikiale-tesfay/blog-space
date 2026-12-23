import { API } from "@/api/Axios";
import { useSelectStore } from "@/store/store";
import { useEffect, useState } from "react";

// Teacher's selected class (persisted store) + their subject id from /api/teachers/me
export const useTeacherClass = () => {
  const classId = useSelectStore((s) => s.selectedClass);
  const [teacher, setTeacher] = useState(null);
  const [subjectId, setSubjectId] = useState(null);

  useEffect(() => {
    const getTeacher = async () => {
      try {
        const res = await API.get("/api/teachers/me");
        const t = res.data.teacher;
        setTeacher(t);
        const sub = t?.subjectId;
        setSubjectId(sub?._id || sub || null);
      } catch (error) {
        console.log(error);
      }
    };
    getTeacher();
  }, []);

  return { classId, subjectId, teacher };
};
