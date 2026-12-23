import { API } from "@/api/Axios";
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const DepartmentClasses = () => {
  const { departmentId } = useParams();

  const [department, setDepartment] = useState(null);
  const [classes, setClasses] = useState([]);

  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      const res = await API.get(`/api/departments/${departmentId}`);
      setDepartment(res.data.department);
      setClasses(res.data.classes || []);
    } catch (error) {
      console.log(error);
      setError(error.response?.data?.message || "Failed to load classes");
    }
  };

  useEffect(() => {
    fetchData();
  }, [departmentId]);

  const handleCreateClass = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Class name is required");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      await API.post("/api/classes", {
        departmentId,
        name: name.trim(),
      });
      setName("");
      setSuccess("Class created successfully");
      fetchData();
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
        <Link to={`/admin/departments/${departmentId}`} className="text-sm text-gray-500 hover:underline">
          &larr; {department?.name || "Department"}
        </Link>
        <h1 className="mb-2 mt-2 text-3xl font-bold text-foreground">Classes{department ? ` — ${department.name}` : ""}</h1>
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
      <form onSubmit={handleCreateClass} className="max-w-md p-4 mb-8 border rounded">
        <h2 className="mb-4 text-lg font-bold">Create Class</h2>
        <div className="mb-4">
          <label htmlFor="className" className="block mb-2 text-sm font-medium">
            Class Name
          </label>
          <input
            id="className"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. 100 Level A"
            className="w-full px-3 py-2 border rounded"
            disabled={isLoading}
          />
        </div>
        <button type="submit" className="px-4 py-2 border rounded hover:bg-gray-100" disabled={isLoading}>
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
            <Link key={c._id} to={`/admin/classes/${c._id}`} className="flex items-center gap-4 p-3 border rounded hover:bg-gray-50">
              <span className="font-medium">{c.name}</span>
              <span className="ml-auto text-sm text-gray-500">{c.department || c.departmentId?.name}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default DepartmentClasses;
