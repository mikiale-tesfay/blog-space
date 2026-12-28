import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  FolderOpen,
  MessageSquare,
  Settings,
  Users,
  GraduationCap,
  ClipboardCheck,
  Calendar,
  Megaphone,
  UserCircle,
  LifeBuoy,
  AtSign,
  LogOut,
} from "lucide-react";
import { useToggleStore } from "@/store/toggle";
import { useSelectStore } from "@/store/store";
import { useAuthStore } from "@/store/useAuthStore";

// Simplified navigation items
const NAV_ITEMS = [
  { path: "/teacher-dashboard", label: "Overview", icon: LayoutDashboard },
  { path: "/teacher-dashboard/quizzes", label: "Quizzes", icon: FolderOpen },
  { path: "/teacher-dashboard/assessments", label: "Assessments", icon: FileText },
  // { path: "/teacher-dashboard/groups", label: "Groups", icon: Users },
  { path: "/teacher-dashboard/students", label: "Students", icon: GraduationCap },
  { path: "/teacher-dashboard/attendance", label: "Attendance", icon: ClipboardCheck },
  { path: "/teacher-dashboard/calendar", label: "Calendar", icon: Calendar },
  { path: "/teacher-dashboard/announcements", label: "Announcements", icon: Megaphone },
  { path: "/teacher-dashboard/messages", label: "Messages", icon: MessageSquare },
  { path: "/teacher-dashboard/settings", label: "Settings", icon: Settings },
  { path: "/teacher-dashboard/profile", label: "Profile", icon: UserCircle },
  { path: "/teacher-dashboard/support", label: "Support", icon: LifeBuoy },
];

// Navigation Link Component
const NavLink = ({ to, icon: Icon, label, isActive, closeSidebar }) => (
  <Link
    to={to}
    onClick={closeSidebar}
    className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all duration-200 whitespace-nowrap ${
      isActive ? "text-gray-700 bg-blue-500/30 font-semibold" : "hover:bg-white hover:text-gray-900"
    }`}
  >
    <Icon className="w-4 h-4 shrink-0" />
    <span className="text">{label}</span>
  </Link>
);

// Main Component
const TeacherSidebar = () => {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);
  const [accountOpen, setAccountOpen] = useState(false);
  const sidebarOpen = useToggleStore((s) => s.teacherSidebarOpened);
  const closeSidebar = useToggleStore((s) => s.closeTeacherSidebar);
  const selectedClass = useSelectStore((s) => s.selectedClass);
  const location = useLocation();

  // const teacher = useTeacherData();
  const getDynamicPath = (path) => {
    if (path.includes("?")) {
      return `${path}&class=${selectedClass}`;
    }
    return `${path}?class=${selectedClass}`;
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Sidebar */}
      <div
        className={` ${sidebarOpen ? "w-full min-w-70 max-w-70" : "max-md:w-0 lg:min-w-70"}
          fixed lg:sticky top-0 left-0 bg-muted border-r h-screen border-border transition-all duration-300 z-40 w-72 shadow-lg        
          md:relative md:w-auto md:shadow-none md:translate-x-0
        `}
      >
        <div className="flex flex-col h-full overflow-hidden">
          <div className="flex justify-between px-4 py-2">
            <h2 className="tect-2xl font-serif font-bold text-amber-700">Teah.Portal</h2>
            <button onClick={closeSidebar} className="rounded-xl md:hidden border px-4 py-1">
              Close
            </button>
          </div>

          <div className="flex-1 px-2 py-4 overflow-x-auto overflow-y-auto">
            <nav className="flex flex-col flex-nowrap gap-2 md:flex-wrap md:gap-1.5">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.path}
                  to={getDynamicPath(item.path)}
                  icon={item.icon}
                  label={item.label}
                  isActive={isActive(item.path)}
                  closeSidebar={closeSidebar}
                />
              ))}
            </nav>
          </div>

          {/* Footer — account popup */}
          <div className="relative px-2 py-3 text-xs text-gray-400 border-t border-gray-100">
            {accountOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setAccountOpen(false)} />
                <div className="absolute bottom-full left-3 right-3 z-50 mb-2 flex h-90 w-50 flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-xl">
                  {/* Identity */}
                  <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
                    {user?.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.name} className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                        {(user?.name || "T").charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900">{user?.name || "Teacher"}</p>
                      <p className="truncate text-xs text-gray-500">{user?.email || ""}</p>
                    </div>
                  </div>

                  {/* Menu */}
                  <div className="flex flex-1 flex-col gap-1 pt-3">
                    <button
                      onClick={() => {
                        setAccountOpen(false);
                        navigate("/teacher-dashboard/profile");
                      }}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <UserCircle className="w-4 h-4" /> Profile
                    </button>
                    <button
                      onClick={() => {
                        setAccountOpen(false);
                        navigate("/teacher-dashboard/settings");
                      }}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <AtSign className="w-4 h-4" /> Account
                    </button>
                    <div className="my-1 border-t border-gray-100" />
                    <button
                      onClick={() => {
                        setAccountOpen(false);
                        logout();
                        navigate("/");
                      }}
                      className="mt-auto flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </div>
                </div>
              </>
            )}

            <button
              onClick={() => setAccountOpen((v) => !v)}
              className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left bg-white border border-transparent hover:border-border"
            >
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name} className="h-8 w-8 rounded-full object-cover" />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-xs font-bold text-white">
                  {(user?.name || "T").charAt(0).toUpperCase()}
                </span>
              )}
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-gray-800">{user?.name || "Teacher"}</span>
                <span className="block truncate text-xs text-gray-400">{user?.email || ""}</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-opacity-50 bg-black/10 md:hidden" onClick={closeSidebar} />}
    </>
  );
};

export default TeacherSidebar;
