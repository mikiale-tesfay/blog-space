import { API } from "@/api/Axios";
import { useAuthStore } from "@/store/useAuthStore";
import React, { useEffect, useState } from "react";

const Classes = () => {
  const user = useAuthStore((s) => s.user);
  const [classes, setClasses] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [department, setDepartment] = useState("");
  const [name, setName] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const init = async () => {
      try {
        const [classesRes, departmentsRes] = await Promise.all([API.get("/api/classes"), API.get(`/api/departments?schoolId=${user?.schoolId}`)]);
        setClasses(classesRes.data.classes || []);
        setDepartments(departmentsRes.data.departments || []);
      } catch (error) {
        console.log(error);
        setError("Failed to load data");
      }
    };
    init();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!department.trim() || !name.trim()) {
      setError("Department and class name are required");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess("");

    const selectedDepartment = departments.find((d) => d._id === department);

    try {
      await API.post("/api/classes", {
        department: selectedDepartment?.name || department,
        name: name.trim(),
      });
      setDepartment("");
      setName("");
      setSuccess("Class created successfully");
      const res = await API.get("/api/classes");
      setClasses(res.data.classes || []);
    } catch (error) {
      console.log(error);
      setError(error.response?.data?.message || "Failed to create class");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-2 mx-auto sm:p-4 lg:p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="mb-2 text-3xl font-bold text-foreground">ADMINISTRATOR</h1>
        <p className="ml-2">Manage Classes</p>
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

      {/* Create Class Form */}
      <form onSubmit={handleSubmit} className="max-w-2xl p-4 mb-8 border rounded">
        <h2 className="mb-4 text-lg font-bold">Create Class</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="department" className="block mb-2 text-sm font-medium">
              Department
            </label>
            <select
              id="department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3 py-2 border rounded"
              disabled={isLoading}
            >
              <option value="">Select a department</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
            {departments.length === 0 && <p className="mt-1 text-xs text-gray-500">No departments yet — create one on the Departments page first.</p>}
          </div>
          <div>
            <label htmlFor="name" className="block mb-2 text-sm font-medium">
              Class Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. 100 Level A"
              className="w-full px-3 py-2 border rounded"
              disabled={isLoading}
            />
          </div>
        </div>
        <button type="submit" className="px-4 py-2 mt-4 border rounded hover:bg-gray-100" disabled={isLoading}>
          {isLoading ? "Creating..." : "Create Class"}
        </button>
      </form>

      {/* Classes List */}
      <h2 className="mb-3 text-xl font-bold">Classes ({classes.length})</h2>
      {classes.length === 0 ? (
        <p className="text-gray-500">No classes yet.</p>
      ) : (
        <div className="space-y-2">
          {classes.map((c) => (
            <div key={c._id} className="flex items-center gap-4 p-3 border rounded">
              <span className="font-medium">{c.name}</span>
              <span className="text-sm text-gray-500">{c.department}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Classes;
