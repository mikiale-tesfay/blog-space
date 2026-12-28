import React from "react";
import StudentSidebar from "./StudentSidebar";
import StudentTopbar from "./StudentTopbar";
import { Outlet } from "react-router-dom";
import StudentNavbar from "./StudentNavbar";

const StudentDashboard = () => {
  return (
    <div className="flex w-full bg-white dark:bg-muted">
      <StudentSidebar />

      {/* Pages */}
      <div className="flex-1 w-full min-w-0 min-h-full dark:rounded-2xl bg-background">
        {/* <StudentNavbar /> */}
        {/* <StudentTopbar /> */}
        <Outlet />
      </div>
    </div>
  );
};

export default StudentDashboard;
