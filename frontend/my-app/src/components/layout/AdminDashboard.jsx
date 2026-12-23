import React from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";

const AdminDashboard = () => {
  return (
    <div className="flex items-start">
      <AdminSidebar />

      <div className="flex-1 w-full">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminDashboard;
