import { API } from "@/api/Axios";
import React, { useEffect, useState } from "react";

const StudentProfile = () => {
  const [student, setStudent] = useState({});

  useEffect(() => {
    const fetchStudent = async () => {
      const res = await API.get("/api/students/me");
      setStudent(res.data.student);
    };
    fetchStudent();
  }, []);

  console.log("Student: ", student);

  return (
    <div>
      <h2>Name: {student?.name}</h2>
      <h2>School: {student?.schoolId?.name || "Unassigned"}</h2>
      <h2>Department: {student?.departmentId?.name || "Unassigned"}</h2>
      <h2>Class: {student?.classId?.name || "Unassigned"}</h2>
    </div>
  );
};

export default StudentProfile;
