import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import TeacherTopbar from "./TeacherTopbar";
import TeacherSidebar from "./TeacherSidebar";
import Breadcrumbs from "@/components/Breadcrumbs";
import SelectClass from "@/pages/TeacherDashboard/SelectClass";
import { API } from "@/api/Axios";
import { useSelectStore } from "@/store/store";

const TeacherDashboard = () => {
  // Only block on class selection when nothing is stored yet
  const [selectClassModal, setSelectClassModal] = useState(() => !useSelectStore.getState().selectedClass);
  const [loading, setLoading] = useState(false);

  // Fetch Teacher Classes
  const [classes, setClasses] = useState([]);
  useEffect(() => {
    const fetchClasses = async () => {
      setLoading(true);
      try {
        const res = await API.get("/api/classes/get-my-classes");
        setClasses(res.data.classes || []);
        console.log(res.data);
      } catch (err) {
        console.log("Error fetching classes:", err.response?.data?.message);
        alert("Error", err.response.data.message);
      } finally {
        setLoading(false);
      }
    };
    fetchClasses();
  }, []);

  if (!loading && selectClassModal) {
    return <SelectClass classes={classes} onclose={() => setSelectClassModal(false)} />;
  }

  return (
    <div className={`w-full`}>
      <div className="flex">
        <TeacherSidebar />
        {/* Pages */}
        <div className="w-full">
          <TeacherTopbar />
          <div className={`w-full min-h-[calc(100vh-64px)] overflow-y-auto no-scrollbar`}>
            {/* <Breadcrumbs /> */}

            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
