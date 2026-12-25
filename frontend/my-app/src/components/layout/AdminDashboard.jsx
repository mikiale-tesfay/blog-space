import React from "react";
import { Outlet } from "react-router-dom";
import { Menu, X } from "lucide-react";
import AdminSidebar from "./AdminSidebar";
import Breadcrumbs from "@/components/Breadcrumbs";
import { useToggleStore } from "@/store/toggle";

const AdminDashboard = () => {
  const sidebarOpen = useToggleStore((s) => s.adminSidebarOpened);
  const openSidebar = useToggleStore((s) => s.openAdminSidebar);
  const closeSidebar = useToggleStore((s) => s.closeAdminSidebar);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Mobile topbar */}
      <div className="flex items-center gap-2 px-4 py-3 border-b bg-background md:hidden">
        <button
          onClick={sidebarOpen ? closeSidebar : openSidebar}
          className="p-2 transition-colors rounded-lg hover:bg-gray-100"
          aria-label="Toggle navigation"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
        <span className="text-lg font-bold">Admin</span>
      </div>

      <div className="flex items-start flex-1">
        <AdminSidebar />

        <div className="flex-1 w-full">
          {/* <Breadcrumbs /> */}
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
