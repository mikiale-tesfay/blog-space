import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  BookOpen,
  FileQuestion,
  ClipboardList,
  MessageSquare,
  Bell,
  Users,
  Settings,
  UserCircle,
  GraduationCap,
  AtSign,
  LogOut,
  Search,
  PanelLeft,
  Sparkles,
} from "lucide-react";
import { useToggleStore } from "@/store/toggle";
import { useAuthStore } from "@/store/useAuthStore";

const LEARNING_ITEMS = [
  { path: "/student-dashboard/home", label: "Home", icon: Home, match: (p) => p === "/student-dashboard" || p === "/student-dashboard/home" },
  { path: "/student-dashboard/courses", label: "Courses", icon: BookOpen },
  { path: "/student-dashboard/quizzes", label: "Questions", icon: FileQuestion },
  { path: "/student-dashboard/assessments", label: "Assessments", icon: ClipboardList },
];

const MORE_ITEMS = [
  { path: "/campus/community", label: "Community", icon: Users, match: (p) => p.startsWith("/campus/community") },
  // { path: "/campus/community", label: "Study Groups", icon: Users, match: (p) => p.startsWith("/campus/community") },
  { path: "/student-dashboard/messages", label: "Messages", icon: MessageSquare },
  { path: "/student-dashboard/notifications", label: "Notifications", icon: Bell },
  { path: "/student-dashboard/settings", label: "Settings", icon: Settings },
];

const NavLink = ({ to, icon: Icon, label, isActive, closeSidebar, collapsed }) => (
  <Link
    to={to}
    onClick={closeSidebar}
    title={collapsed ? label : undefined}
    className={`flex items-center gap-2 rounded-lg transition-all duration-200 whitespace-nowrap ${
      collapsed ? "justify-start px-2 py-2" : "gap-2.5 pl-3 pr-3 py-1.5"
    } ${isActive ? "text-gray-700 bg-blue-500/10 font-semibold" : "text-gray-600 hover:bg-blue-500/10 hover:text-gray-900"}`}
  >
    {isActive && !collapsed && <div className="w-1 h-4 bg-blue-800 rounded -ml-2 mr-1.5" />}
    {isActive && collapsed && <div className="absolute left-0 w-1 h-4 bg-blue-800 rounded" />}
    <Icon className="w-4 h-4 shrink-0" />
    <span className={`text truncate ${collapsed ? "overflow-hidden" : ""}`}>{label}</span>
  </Link>
);

const StudentSidebar = () => {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);
  const [accountOpen, setAccountOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const sidebarOpen = useToggleStore((s) => s.studentSidebarOpened);
  const closeSidebar = useToggleStore((s) => s.closeStudentSidebar);
  const location = useLocation();

  const isActive = (item) => (item.match ? item.match(location.pathname) : location.pathname === item.path);

  return (
    <>
      <div
        className={`${sidebarOpen ? "w-full md:w-60" : "max-md:w-0"} ${collapsed ? "md:w-14 hover:w-60" : "md:w-60"}
          fixed lg:sticky top-0 left-0 bg-muted border-r h-screen border-border transition-all duration-300 z-40 shadow-lg
          md:relative md:shadow-none md:translate-x-0 flex flex-col
        `}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-3 py-3 mb-3">
            {!collapsed && <h2 className="text-xl font-serif font-bold text-blue-800 truncate pl-2">OpenLabs</h2>}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCollapsed((v) => !v)}
                className="hidden md:flex p-1.5 rounded-lg text-gray-500 hover:bg-gray-200/60"
                title="Toggle sidebar"
              >
                <PanelLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search (screenshot style, clickable div) */}
          {!collapsed && (
            <div className="px-3 pb-3 flex items-center gap-2">
              <div className="flex flex-1 items-center gap-2 rounded-md border border-gray-200 bg-gray-100 px-3 py-2.5 cursor-pointer" title="Search">
                <Search className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span className="w-full text-xs text-gray-400">Search</span>
                <span className="text-[10px] text-gray-400 border border-gray-300 rounded px-1 py-0.5 leading-none">⌘K</span>
              </div>
            </div>
          )}

          <div className="px-2 mb-3">
            <div onClick={() => setCollapsed(true)}>
              <NavLink
                key={""}
                to={"/student-dashboard/chat"}
                icon={Sparkles}
                label={"Talk AI"}
                isActive={isActive("/student-dashboard/chat")}
                closeSidebar={closeSidebar}
                collapsed={collapsed}
              />
            </div>
          </div>

          {/* Nav */}
          <div className="flex-1 px-2 py-1 overflow-y-auto overflow-x-hidden">
            <div className="mb-4">
              {!collapsed && <p className="px-3 mb-1.5 text-[11px] font-semibold tracking-wider text-gray-400 uppercase">Learning</p>}
              <nav className="flex flex-col gap-1">
                {LEARNING_ITEMS.map((item) => (
                  <NavLink
                    key={item.label}
                    to={item.path}
                    icon={item.icon}
                    label={item.label}
                    isActive={isActive(item)}
                    closeSidebar={closeSidebar}
                    collapsed={collapsed}
                  />
                ))}
              </nav>
            </div>

            <div className="mb-4">
              {!collapsed && <p className="px-3 mb-1.5 text-[11px] font-semibold tracking-wider text-gray-400 uppercase">More</p>}
              <nav className="flex flex-col gap-1">
                {MORE_ITEMS.map((item) => (
                  <NavLink
                    key={item.label}
                    to={item.path}
                    icon={item.icon}
                    label={item.label}
                    isActive={isActive(item)}
                    closeSidebar={closeSidebar}
                    collapsed={collapsed}
                  />
                ))}
              </nav>
            </div>
          </div>

          {/* Footer / Account */}
          <div className="relative px-2 py-3 text-xs text-gray-400 border-t border-gray-100">
            {accountOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setAccountOpen(false)} />
                <div className="absolute bottom-full left-3 right-3 z-50 mb-2 flex flex-col rounded-xl border border-gray-200 bg-white p-2 pt-3 shadow-xl">
                  <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
                    <div className="min-w-0 border-l-2 border-blue-700 pl-3 bg-blue-50 w-full py-1">
                      <p className="truncate text-sm font-semibold text-gray-900">{user?.name || "Student"}</p>
                      <p className="truncate text-xs text-gray-500">{user?.email || ""}</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 pt-2">
                    {[
                      { label: "Profile", icon: UserCircle, path: "/student-dashboard/profile" },
                      { label: "Account", icon: AtSign, path: "/student-dashboard/settings" },
                      { label: "My Class", icon: GraduationCap, path: "/student-dashboard/home" },
                    ].map(({ label, icon: Icon, path }) => (
                      <button
                        key={label}
                        onClick={() => {
                          setAccountOpen(false);
                          navigate(path);
                        }}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <Icon className="w-4 h-4" /> {label}
                      </button>
                    ))}
                    <div className="my-1 border-t border-gray-100" />
                    <button
                      onClick={() => {
                        setAccountOpen(false);
                        logout();
                        navigate("/");
                      }}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </div>
                </div>
              </>
            )}

            <button
              onClick={() => setAccountOpen((v) => !v)}
              className={`flex w-full items-center rounded-xl px-2 py-2 text-left bg-white border border-transparent hover:border-border gap-2 ${
                collapsed ? "" : ""
              }`}
            >
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name} className="h-8 w-8 rounded-full object-cover" />
              ) : (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500 text-xs font-bold text-white">
                  {(user?.name || "S").charAt(0).toUpperCase()}
                </span>
              )}

              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-gray-800">{user?.name || "Student"}</span>
                <span className="block truncate text-xs text-gray-400">{user?.email || ""}</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/10 md:hidden" onClick={closeSidebar} />}
    </>
  );
};

export default StudentSidebar;
