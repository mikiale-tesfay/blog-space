import ThemeToggle from "@/context/Toggle";
import { useToggleStore } from "@/store/toggle";
import { Menu, X } from "lucide-react";
import React from "react";
import { Link } from "react-router-dom";

const TeacherTopbar = () => {
  const sidebarOpen = useToggleStore((s) => s.teacherSidebarOpened);
  const openSidebar = useToggleStore((s) => s.openTeacherSidebar);
  const closeSidebar = useToggleStore((s) => s.closeTeacherSidebar);

  return (
    <div className="sticky top-0 flex z-40 justify-end w-full h-16 p-4 bg-white border-b border-border dark:bg-muted">
      <div className="flex items-center justify-end gap-3">
        <div className="absolute z-10 md:hidden top-6 left-4">
          <button
            onClick={sidebarOpen ? closeSidebar : openSidebar}
            className="p-2 transition-colors rounded-lg hover:bg-gray-100 md:hidden"
            aria-label="Toggle navigation"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <Link to="/teacher/select" className="px-3 py-1.5 text-sm border border-border rounded hover:bg-white/10">
          Switch class
        </Link>
      </div>
    </div>
  );
};

export default TeacherTopbar;
