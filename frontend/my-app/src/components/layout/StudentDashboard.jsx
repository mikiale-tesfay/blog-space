import React from "react";
import StudentSidebar from "./StudentSidebar";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Outlet } from "react-router-dom";

const StudentDashboard = () => {
  return (
    <div className="w-full bg-white dark:bg-muted">
      {/* Sidebar */}

      <StudentSidebar />

      {/* <StudentTopbar /> */}

      {/* Pages */}
      <div className="w-full min-h-full dark:rounded-2xl bg-background">
        {/* <Breadcrumbs /> */}
        <Outlet />
      </div>
    </div>
  );
};

export default StudentDashboard;
