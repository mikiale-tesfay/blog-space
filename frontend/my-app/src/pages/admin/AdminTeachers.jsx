import { API } from "@/api/Axios";
import React, { useEffect, useState } from "react";

const AdminTeachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [users, setUsers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);

  const [accountId, setAccountId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [selectedClasses, setSelectedClasses] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      const [teachersRes, usersRes, subjectsRes, classesRes] = await Promise.all([
        API.get("/api/teachers"),
        API.get("/api/users"),
        API.get("/api/subjects"),
        API.get("/api/classes"),
      ]);
      setTeachers(teachersRes.data.teachers || []);
      setUsers(usersRes.data || []);
      setSubjects(subjectsRes.data.subjects || []);
      setClasses(classesRes.data.classes || []);
    } catch (error) {
      console.log(error);
      setError("Failed to load data");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const teacherAccountIds = new Set(teachers.map((t) => t.accountId?._id || t.accountId));
  const availableUsers = users.filter((u) => !teacherAccountIds.has(u._id));

  const toggleClass = (classId) => {
    setSelectedClasses((prev) => (prev.includes(classId) ? prev.filter((c) => c !== classId) : [...prev, classId]));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!accountId || !subjectId || selectedClasses.length === 0) {
      setError("Please select a user, a subject and at least one class");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      await API.post("/api/teachers/admin", {
        accountId,
        subjectId,
        classes: selectedClasses,
      });
      setAccountId("");
      setSubjectId("");
      setSelectedClasses([]);
      setSuccess("Teacher created successfully");
      fetchData();
    } catch (error) {
      console.log(error);
      setError(error.response?.data?.message || "Failed to create teacher");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-2 mx-auto sm:p-4 lg:p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="mb-2 text-3xl font-bold text-foreground">ADMINISTRATOR</h1>
        <p className="ml-2">Manage Teachers</p>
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
          <label htmlFor="subject" className="block mb-2 text-sm font-medium">
            Subject
          </label>
          <select
            id="subject"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="w-full px-3 py-2 border rounded"
            disabled={isLoading}
          >
            <option value="">Select a subject</option>
            {subjects.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label className="block mb-2 text-sm font-medium">Classes</label>
          <div className="space-y-1">
            {classes.map((c) => (
              <label key={c._id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selectedClasses.includes(c._id)}
                  onChange={() => toggleClass(c._id)}
                  disabled={isLoading}
                />
                {c.department} - {c.name}
              </label>
            ))}
            {classes.length === 0 && <p className="text-sm text-gray-500">No classes available</p>}
          </div>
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
          {isLoading ? "Creating..." : "Add Teacher"}
        </button>
      </form>

      {/* List */}
      <h2 className="mb-3 text-xl font-bold">Teachers ({teachers.length})</h2>
      {teachers.length === 0 ? (
        <p className="text-gray-500">No teachers yet.</p>
      ) : (
        <div className="space-y-2">
          {teachers.map((t) => (
            <div key={t._id} className="flex items-center gap-4 p-3 border rounded">
              <div>
                <span className="font-medium">{t.accountId?.name || "Unknown"}</span>
                <span className="ml-2 text-sm text-gray-500">{t.accountId?.email}</span>
              </div>
              <span className="text-sm text-gray-500">Subject: {t.subjectId?.name || "-"}</span>
              <span className="text-sm text-gray-500">Classes: {t.classes?.length || 0}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminTeachers;
