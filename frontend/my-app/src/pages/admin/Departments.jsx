import { API } from "@/api/Axios";
import React, { useEffect, useState } from "react";

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [schools, setSchools] = useState([]);

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [schoolId, setSchoolId] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      const [departmentsRes, schoolsRes] = await Promise.all([API.get("/api/departments"), API.get("/api/schools/manage")]);
      setDepartments(departmentsRes.data.departments || []);
      setSchools(schoolsRes.data.schools || []);
    } catch (error) {
      console.log(error);
      setError("Failed to load data");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Department name is required");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      await API.post("/api/departments", {
        name: name.trim(),
        code: code.trim(),
        schoolId: schoolId || undefined,
      });
      setName("");
      setCode("");
      setSchoolId("");
      setSuccess("Department created successfully");
      fetchData();
    } catch (error) {
      console.log(error);
      setError(error.response?.data?.message || "Failed to create department");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-2 mx-auto sm:p-4 lg:p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="mb-2 text-3xl font-bold text-foreground">ADMINISTRATOR</h1>
        <p className="ml-2">Manage Departments</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="max-w-2xl p-4 mb-8 border rounded">
        <h2 className="mb-4 text-lg font-bold">Create Department</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="name" className="block mb-2 text-sm font-medium">
              Department Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Computer Science"
              className="w-full px-3 py-2 border rounded"
              disabled={isLoading}
            />
          </div>
          <div>
            <label htmlFor="code" className="block mb-2 text-sm font-medium">
              Code
            </label>
            <input
              id="code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. CSC"
              className="w-full px-3 py-2 border rounded"
              disabled={isLoading}
            />
          </div>
          <div>
            <label htmlFor="school" className="block mb-2 text-sm font-medium">
              School
            </label>
            <select
              id="school"
              value={schoolId}
              onChange={(e) => setSchoolId(e.target.value)}
              className="w-full px-3 py-2 border rounded"
              disabled={isLoading}
            >
              <option value="">Select a school</option>
              {schools.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        {schools.length === 0 && <p className="mt-2 text-xs text-gray-500">No schools yet — school creation comes with admin setup.</p>}

        {error && (
          <div className="p-2 mt-4 border border-red-300 bg-red-50">
            <span className="text-sm">{error}</span>
          </div>
        )}

        {success && (
          <div className="p-2 mt-4 border border-green-300 bg-green-50">
            <span className="text-sm">{success}</span>
          </div>
        )}

        <button type="submit" className="px-4 py-2 mt-4 border rounded hover:bg-gray-100" disabled={isLoading}>
          {isLoading ? "Creating..." : "Create Department"}
        </button>
      </form>

      {/* List */}
      <h2 className="mb-3 text-xl font-bold">Departments ({departments.length})</h2>
      {departments.length === 0 ? (
        <p className="text-gray-500">No departments yet.</p>
      ) : (
        <div className="space-y-2">
          {departments.map((d) => (
            <div key={d._id} className="flex items-center gap-4 p-3 border rounded">
              <span className="font-medium">{d.name}</span>
              {d.code && <span className="text-sm text-gray-500">{d.code}</span>}
              {d.schoolId?.name && <span className="text-sm text-gray-500">({d.schoolId.name})</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Departments;
