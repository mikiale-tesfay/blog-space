import React from "react";
import { Outlet } from "react-router-dom";
import TeacherTopbar from "./TeacherTopbar";
import TeacherSidebar from "./TeacherSidebar";

const TeacherDashboard = () => {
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
