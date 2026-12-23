import { API } from "@/api/Axios";
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BookOpen, GraduationCap } from "lucide-react";

const DepartmentDetail = () => {
  const { departmentId } = useParams();

  const [department, setDepartment] = useState(null);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDepartment = async () => {
      try {
        const res = await API.get(`/api/departments/${departmentId}`);
        setDepartment(res.data.department);
        setClasses(res.data.classes || []);
        setSubjects(res.data.subjects || []);
      } catch (error) {
        console.log(error);
        setError(error.response?.data?.message || "Failed to load department");
      }
    };
    fetchDepartment();
  }, [departmentId]);

  if (!department) {
    return <p className="p-6 text-gray-500">{error || "Loading department..."}</p>;
  }

  const cards = [
    {
      to: `/admin/departments/${departmentId}/classes`,
      icon: GraduationCap,
      title: "Classes",
      count: classes.length,
      description: "Create and manage classes, rosters and enrollments",
    },
    {
      to: `/admin/departments/${departmentId}/subjects`,
      icon: BookOpen,
      title: "Subjects",
      count: subjects.length,
      description: "Create subjects and manage chapters and topics",
    },
  ];

  return (
    <div className="p-2 mx-auto sm:p-4 lg:p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <Link to="/admin/departments" className="text-sm text-gray-500 hover:underline">
          &larr; Departments
        </Link>
        <h1 className="mb-2 mt-2 text-3xl font-bold text-foreground">{department.name}</h1>
        <p className="ml-2">
          {department.code && <span className="mr-2 text-sm text-gray-500">{department.code}</span>}
          {department.schoolId?.name && <span className="text-sm text-gray-500">{department.schoolId.name}</span>}
        </p>
      </div>

      {error && (
        <div className="p-2 mb-4 border border-red-300 bg-red-50 max-w-md">
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Section cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 max-w-3xl">
        {cards.map(({ to, icon, title, count, description }) => (
          <Link key={to} to={to} className="p-6 border rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors">
            <div className="flex items-center gap-3 mb-3">
              {React.createElement(icon, { className: "w-6 h-6 text-gray-600" })}
              <h2 className="text-xl font-bold">{title}</h2>
              <span className="ml-auto px-2 py-0.5 text-sm font-medium bg-gray-100 rounded-full">{count}</span>
            </div>
            <p className="text-sm text-gray-500">{description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default DepartmentDetail;
