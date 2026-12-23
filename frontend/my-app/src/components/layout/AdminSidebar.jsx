import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { School, FileText, GraduationCap } from "lucide-react";
import { useToggleStore } from "@/store/toggle";
import ThemeToggle from "@/context/Toggle";
import { useAuthStore } from "@/store/useAuthStore";

// Simplified navigation items
const NAV_ITEMS = [
  { path: "/admin/school", label: "School", icon: School },
  { path: "/admin/departments", label: "Departments", icon: FileText },
  { path: "/admin/teachers", label: "Teachers", icon: GraduationCap },
];

// Navigation Link Component
const NavLink = ({ to, icon: Icon, label, isActive }) => (
  <Link
    to={to}
    className={`flex items-center gap-2 px-3 py-2 transition-all duration-200 whitespace-nowrap ${
      isActive ? "bg-muted font-semibold" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
    }`}
  >
    <Icon className="w-4 h-4 shrink-0" />
    <span className="text-sm">{label}</span>
  </Link>
);

// Main Component
const AdminSidebar = () => {
  const navigate = useNavigate();
  const sidebarOpen = useToggleStore((s) => s.adminSidebarOpened);
  const closeSidebar = useToggleStore((s) => s.closeAdminSidebar);
  const logout = useAuthStore((s) => s.logout);
  const location = useLocation();

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  return (
    <>
      {/* Sidebar */}
      <div
        className={` ${sidebarOpen ? "w-full min-w-70 max-w-70" : "max-md:w-0"}
          fixed lg:sticky top-0 left-0 bg-background border-r h-screen border-border transition-all duration-300 z-40 w-72 shadow-lg        
          md:relative md:w-auto md:shadow-none md:translate-x-0
        `}
      >
        <div className="flex flex-col h-full overflow-hidden">
          <h2 className="text-xl font-bold p-4 pt-5 pl-6">MU. Portal</h2>

          <div className="flex-1 p-4 overflow-x-auto overflow-y-auto">
            <nav className="flex flex-col flex-nowrap gap-2 md:flex-wrap md:gap-1.5">
              {NAV_ITEMS.map((item) => (
                <NavLink key={item.path} to={item.path} icon={item.icon} label={item.label} isActive={isActive(item.path)} />
              ))}
            </nav>
          </div>
          <ThemeToggle />
          {/* Footer */}
          <footer className="p-2">
            <button
              onClick={() => {
                logout();
                navigate("/");
              }}
              className="px-3 py-2 rounded-xl w-full cursor-pointer border"
            >
              Logout
            </button>
          </footer>
          <div className="px-4 py-3 text-xs text-gray-400 border-t border-gray-100 md:hidden">v2.4.0 • Enterprise License</div>
        </div>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-opacity-50 bg-black/10 md:hidden" onClick={closeSidebar} />}
    </>
  );
};

export default AdminSidebar;
