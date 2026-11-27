import { API } from "@/api/Axios";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const RegisterStudent = () => {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);

  // fetch Classes
  useEffect(() => {
    const getClasses = async () => {
      const res = await API.get("api/classes");
      setClasses(res.data.classes);
    };
    getClasses();
  }, []);

  // Create Student
  const register = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post(`/api/students`, {
        classId: selectedClass,
      });
      alert(res.data.message);
    } catch (error) {
      console.log(error);
      alert(error.response.data.message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-3 pt-10">
      <form onSubmit={register} className="p-3 border m-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {classes.map((c) => (
            <div
              onClick={() => setSelectedClass(c._id)}
              key={c._id}
              className="p-3 cursor-pointer border border-border bg-white dark:bg-background rounded-md flex justify-between items-center"
            >
              <div>
                <h2>{c.department}</h2>
                <p>{c.name}</p>
              </div>
              {selectedClass === c._id ? <h2>✓</h2> : ""}
            </div>
          ))}
        </div>
        <button type="submit" className="px-3 py-1 border m-3">
          Register
        </button>
      </form>
    </div>
  );
};

export default RegisterStudent;
