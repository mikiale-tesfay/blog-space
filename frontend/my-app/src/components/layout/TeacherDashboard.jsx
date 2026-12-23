import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import TeacherTopbar from "./TeacherTopbar";
import TeacherSidebar from "./TeacherSidebar";
import SelectClass from "@/pages/TeacherDashboard/SelectClass";
import { API } from "@/api/Axios";

const TeacherDashboard = () => {
  // If Zustand Selected Class !== one of Teachers class
  const [selectClassModal, setSelectClassModal] = useState(true);

  // Fetch Teacher Classes
  const [classes, setClasses] = useState([]);
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await API.get("/api/classes/get-my-classes");
        setClasses(res.data.classes || []);
        console.log(res.data);
      } catch (err) {
        console.log("Error fetching classes:", err.response?.data?.message);
        alert("Error", err.response.data.message);
      }
    };
    fetchClasses();
  }, []);

  if (selectClassModal) {
    return <SelectClass classes={classes} onclose={() => setSelectClassModal(false)} />;
  }
  return (
    <div className={`w-full`}>
      <TeacherTopbar />

      <div className="flex">
        <TeacherSidebar />
        {/* Pages */}
        <div className={`w-full min-h-[calc(100vh-128px)] overflow-y-auto no-scrollbar`}>
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
