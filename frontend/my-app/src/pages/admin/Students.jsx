import { API } from "@/api/Axios";
import React, { useEffect, useState } from "react";

const Students = () => {
  const [students, setStudents] = useState([]);
  const [users, setUsers] = useState([]);
  const [classes, setClasses] = useState([]);

  const [accountId, setAccountId] = useState("");
  const [classId, setClassId] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      const [studentsRes, usersRes, classesRes] = await Promise.all([
        API.get("/api/students/all"),
        API.get("/api/users"),
        API.get("/api/classes"),
      ]);
      setStudents(studentsRes.data.students || []);
      setUsers(usersRes.data || []);
      setClasses(classesRes.data.classes || []);
    } catch (error) {
      console.log(error);
      setError("Failed to load data");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const studentAccountIds = new Set(students.map((s) => s.accountId?._id || s.accountId));
  const availableUsers = users.filter((u) => !studentAccountIds.has(u._id));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!accountId || !classId) {
      setError("Please select a user and a class");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      const selectedClass = classes.find((c) => c._id === classId);
      await API.post("/api/students/admin", {
        accountId,
        classId,
        department: selectedClass?.department || "",
      });
      setAccountId("");
      setClassId("");
      setSuccess("Student created successfully");
      fetchData();
    } catch (error) {
      console.log(error);
      setError(error.response?.data?.message || "Failed to create student");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-2 mx-auto sm:p-4 lg:p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="mb-2 text-3xl font-bold text-foreground">ADMINISTRATOR</h1>
        <p className="ml-2">Manage Students</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="max-w-md mb-8">
        <div className="mb-4">
          <label htmlFor="user" className="block mb-2 text-sm font-medium">
            User
          </label>
          <select
            id="user"
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="w-full px-3 py-2 border rounded"
            disabled={isLoading}
          >
            <option value="">Select a user</option>
            {availableUsers.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name} ({u.email})
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label htmlFor="class" className="block mb-2 text-sm font-medium">
            Class
          </label>
          <select
            id="class"
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="w-full px-3 py-2 border rounded"
            disabled={isLoading}
          >
            <option value="">Select a class</option>
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.department} - {c.name}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="p-2 mb-4 border border-red-300 bg-red-50">
            <span className="text-sm">{error}</span>
          </div>
        )}

        {success && (
          <div className="p-2 mb-4 border border-green-300 bg-green-50">
            <span className="text-sm">{success}</span>
          </div>
        )}

        <button type="submit" className="px-4 py-2 border rounded hover:bg-gray-100" disabled={isLoading}>
          {isLoading ? "Creating..." : "Add Student"}
        </button>
      </form>

      {/* List */}
      <h2 className="mb-3 text-xl font-bold">Students ({students.length})</h2>
      {students.length === 0 ? (
        <p className="text-gray-500">No students yet.</p>
      ) : (
        <div className="space-y-2">
          {students.map((s) => (
            <div key={s._id} className="flex items-center gap-4 p-3 border rounded">
              <div>
                <span className="font-medium">{s.accountId?.name || "Unknown"}</span>
                <span className="ml-2 text-sm text-gray-500">{s.accountId?.email}</span>
              </div>
              <span className="text-sm text-gray-500">
                {s.classId?.department} - {s.classId?.name}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Students;
