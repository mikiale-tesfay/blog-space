import { API } from "@/api/Axios";
import { useSelectStore } from "@/store/store";
import { GraduationCap } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const SelectClass = ({ classes: classesProp, onclose }) => {
  const setClass = useSelectStore((s) => s.setClass);
  const [classes, setClasses] = useState(classesProp || []);
  const [loading, setLoading] = useState(!classesProp);

  // Fetch teacher classes when not provided (e.g. /teacher/select route)
  useEffect(() => {
    if (classesProp) return;
    const fetchClasses = async () => {
      try {
        const res = await API.get("/api/classes/get-my-classes");
        setClasses(res.data.classes || []);
      } catch (err) {
        console.log("Error fetching classes:", err.response?.data?.message);
      } finally {
        setLoading(false);
      }
    };
    fetchClasses();
  }, [classesProp]);

  return (
    <div className="max-w-4xl mx-auto min-h-screen flex flex-col justify-center gap-2 items-center p-4">
      <h1 className="text-2xl font-bold mb-2">Select a Class</h1>
      {loading ? (
        <p className="text-gray-500">Loading classes...</p>
      ) : classes.length === 0 ? (
        <p className="text-gray-500">No classes assigned to you yet.</p>
      ) : (
        <div className="flex flex-col gap-4 w-full">
          {classes.map((c) => (
            <Link
              to={`/teacher-dashboard?class=${c._id}`}
              onClick={() => {
                setClass(c._id);
                onclose?.();
              }}
              key={c._id}
              className="p-6 border rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors"
            >
              <div className="flex items-center gap-3 mb-3">
                <GraduationCap className="w-6 h-6 text-gray-600" />
                <h2 className="text-xl font-bold">{c.name}</h2>
              </div>
              <p className="text-sm text-gray-500">{c.department || c.departmentId?.name}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default SelectClass;
