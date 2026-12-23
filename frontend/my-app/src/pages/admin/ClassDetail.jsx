import { API } from "@/api/Axios";
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const ClassDetail = () => {
  const { classId } = useParams();

  const [classRoom, setClassRoom] = useState(null);
  const [students, setStudents] = useState([]);
  const [users, setUsers] = useState([]);
  const [teachers, setTeachers] = useState([]);

  const [accountId, setAccountId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      const [classRes, studentsRes, usersRes, teachersRes] = await Promise.all([
        API.get(`/api/classes/${classId}`),
        API.get(`/api/students?classId=${classId}`),
        API.get("/api/users"),
        API.get("/api/teachers"),
      ]);
      setClassRoom(classRes.data.classRoom);
      setStudents(studentsRes.data.students || []);
      setUsers(usersRes.data || []);
      setTeachers(teachersRes.data.teachers || []);
    } catch (error) {
      console.log(error);
      setError("Failed to load class data");
    }
  };

  useEffect(() => {
    fetchData();
  }, [classId]);

  const studentIds = new Set(students.map((s) => s._id));
  const availableUsers = users.filter((u) => !studentIds.has(u._id) && u.role !== "student" && u.role !== "admin");

  const classTeachers = teachers.filter((t) => (t.classes || []).some((c) => (c._id || c).toString() === classId));

  const handleEnroll = async (e) => {
    e.preventDefault();

    if (!accountId) {
      setError("Please select a user");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      await API.post("/api/students/admin", {
        accountId,
        classId,
      });
      setAccountId("");
      setSuccess("Student enrolled successfully");
      fetchData();
    } catch (error) {
      console.log(error);
      setError(error.response?.data?.message || "Failed to enroll student");
    } finally {
      setIsLoading(false);
    }
  };

  if (!classRoom) {
    return <p className="p-6 text-gray-500">{error || "Loading class..."}</p>;
  }

  return (
    <div className="p-2 mx-auto sm:p-4 lg:p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <Link to="/admin/departments" className="text-sm text-gray-500 hover:underline">
          &larr; Departments
        </Link>
        <h1 className="mb-2 mt-2 text-3xl font-bold text-foreground">{classRoom.name}</h1>
        <p className="ml-2 text-sm text-gray-500">
          {classRoom.department || classRoom.departmentId?.name}
          {classRoom.departmentId?.schoolId?.name ? ` • ${classRoom.departmentId.schoolId.name}` : ""}
        </p>
      </div>

      {error && (
        <div className="p-2 mb-4 border border-red-300 bg-red-50 max-w-md">
          <span className="text-sm">{error}</span>
        </div>
      )}
      {success && (
        <div className="p-2 mb-4 border border-green-300 bg-green-50 max-w-md">
          <span className="text-sm">{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Students */}
        <div>
          <h2 className="mb-3 text-xl font-bold">Students ({students.length})</h2>

          {/* Enroll form */}
          <form onSubmit={handleEnroll} className="flex gap-2 mb-4">
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="flex-1 px-3 py-2 border rounded"
              disabled={isLoading}
            >
              <option value="">Select a user to enroll</option>
              {availableUsers.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
            <button type="submit" className="px-4 py-2 border rounded hover:bg-gray-100" disabled={isLoading}>
              {isLoading ? "..." : "Enroll"}
            </button>
          </form>

          {students.length === 0 ? (
            <p className="text-gray-500">No students enrolled yet.</p>
          ) : (
            <div className="space-y-2">
              {students.map((s) => (
                <div key={s._id} className="flex items-center gap-4 p-3 border rounded">
                  <div>
                    <span className="font-medium">{s.name || "Unknown"}</span>
                    <span className="ml-2 text-sm text-gray-500">{s.email}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Teachers of this class */}
        <div>
          <h2 className="mb-3 text-xl font-bold">Teachers ({classTeachers.length})</h2>
          {classTeachers.length === 0 ? (
            <p className="text-gray-500">No teachers assigned to this class yet.</p>
          ) : (
            <div className="space-y-2">
              {classTeachers.map((t) => (
                <div key={t._id} className="flex items-center gap-4 p-3 border rounded">
                  <div>
                    <span className="font-medium">{t.name || "Unknown"}</span>
                    <span className="ml-2 text-sm text-gray-500">{t.email}</span>
                  </div>
                  {t.subjectId?.name && <span className="text-sm text-gray-500">{t.subjectId.name}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClassDetail;
