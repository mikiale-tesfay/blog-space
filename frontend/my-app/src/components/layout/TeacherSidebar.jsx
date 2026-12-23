import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, FileText, FolderOpen, Bell, Settings, Menu, X } from "lucide-react";
import { API } from "@/api/Axios";
import { useToggleStore } from "@/store/toggle";
import { useSelectStore } from "@/store/store";
import ThemeToggle from "@/context/Toggle";

// Simplified navigation items
const NAV_ITEMS = [
  { path: "/teacher-dashboard", label: "Students", icon: LayoutDashboard },
  { path: "/teacher-dashboard/assessments", label: "Assessments", icon: FileText },
  { path: "/teacher-dashboard/quizzes", label: "Quizzes", icon: FolderOpen },
  { path: "/teacher-dashboard/groups", label: "Groups", icon: FileText },
  { path: "/teacher-dashboard/class", label: "Class", icon: LayoutDashboard },
];

// Custom hook for teacher data
// const useTeacherData = () => {
//   const [teacher, setTeacher] = useState({});
//   useEffect(() => {
//     const fetchTeacher = async () => {
//       try {
//         const response = await API.get("/api/teachers/me");
//         setTeacher(response.data.teacher || {});
//       } catch (error) {
//         console.error("Failed to fetch teacher data:", error);
//       }
//     };
//     fetchTeacher();
//   }, []);

//   return teacher;
// };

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
const TeacherSidebar = () => {
  const navigate = useNavigate();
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
        className={` ${sidebarOpen ? "w-full min-w-70 max-w-70" : "max-md:w-0"}
          fixed lg:sticky top-0 left-0 bg-background border- h-screen border-border transition-all duration-300 z-40 w-72 shadow-lg        
          md:relative md:w-auto md:shadow-none md:translate-x-0
        `}
      >
        <div className="flex flex-col h-full overflow-hidden">
          <div className="flex justify-end px-4 py-2">
            <button onClick={() => navigate(-1)} className="w-full border p-x-3 py-2 border-border">
              Back
            </button>
            <button onClick={closeSidebar} className="rounded-xl md:hidden border px-4 py-1">
              Close
            </button>
          </div>

          <div className="flex-1 p-4 overflow-x-auto overflow-y-auto">
            <nav className="flex flex-col flex-nowrap gap-2 md:flex-wrap md:gap-1.5">
              {NAV_ITEMS.map((item) => (
                <NavLink key={item.path} to={getDynamicPath(item.path)} icon={item.icon} label={item.label} isActive={isActive(item.path)} />
              ))}
            </nav>
          </div>
          <ThemeToggle />
          {/* Footer */}
          <div className="px-4 py-3 text-xs text-gray-400 border-t border-gray-100 md:hidden">v2.4.0 • Enterprise License</div>
        </div>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-opacity-50 bg-black/10 md:hidden" onClick={closeSidebar} />}
    </>
  );
};

export default TeacherSidebar;
