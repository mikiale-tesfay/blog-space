import ThemeToggle from "@/context/Toggle";
import { useToggleStore } from "@/store/toggle";
import { Menu, X } from "lucide-react";
import React from "react";

const TeacherTopbar = () => {
  const openSidebar = useToggleStore((s) => s.openTeacherSidebar);

  return (
    <div className="relative flex justify-end w-full h-20 p-4 bg-white border-b md:hidden border-border dark:bg-muted">
      <div className="flex items-center justify-end gap-3">
        <div className="absolute z-10 md:hidden top-6 left-4">
          <button onClick={openSidebar} className="p-2 transition-colors rounded-lg hover:bg-gray-100 md:hidden" aria-label="Toggle navigation">
            <Menu className="w-5 h-5" />
          </button>
        </div>
        <ThemeToggle />
      </div>
    </div>
  );
};

export default TeacherTopbar;
