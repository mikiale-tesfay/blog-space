import ThemeToggle from "@/context/Toggle";
import { useToggleStore } from "@/store/toggle";
import { Menu, X } from "lucide-react";
import React from "react";

const StudentTopbar = () => {
  const sidebarOpen = useToggleStore((s) => s.studentSidebarOpened);
  const openSidebar = useToggleStore((s) => s.openStudentSidebar);
  const closeSidebar = useToggleStore((s) => s.closeStudentSidebar);

  return (
    <div className="flex sticky top-0 z-40 items-center justify-between w-full px-3 py-2 bg-white border-b border-border h-14 dark:bg-muted">
      <button
        onClick={sidebarOpen ? closeSidebar : openSidebar}
        className="p-2 transition-colors rounded-lg hover:bg-gray-100 md:hidden"
        aria-label="Toggle navigation"
      >
        {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>
    </div>
  );
};

export default StudentTopbar;
