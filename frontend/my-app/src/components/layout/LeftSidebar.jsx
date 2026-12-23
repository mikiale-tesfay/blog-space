import { useState } from "react";
import { Home, Flame, Globe, Bookmark, FileText, Plus, ChevronDown, ChevronLeft, Compass, Settings, Users, UserCircle } from "lucide-react";
import { useToggleStore } from "@/store/toggle";
import { Link } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";
// import { useToggleStore } from "@/store/toggle";

const joined = [
  { name: "webdev", members: "1.2m" },
  { name: "design", members: "340k" },
  { name: "gaming", members: "2.1m" },
  { name: "askprogramming", members: "88k" },
];

const mainNav = [
  { label: "Home", icon: Home, to: "/" },
  { label: "Popular Posts", icon: Flame },
  { label: "All Posts", icon: Globe },
  { label: "Saved Posts", icon: Bookmark, to: "/saved" },
  { label: "My Posts", icon: FileText },
];

export default function LeftSidebar() {
  const user = useAuthStore((s) => s.user);
  const leftSidebarOpened = useToggleStore((s) => s.leftSidebarOpened);
  const openLeftSidebar = useToggleStore((s) => s.openLeftSidebar);
  const closeLeftSidebar = useToggleStore((s) => s.closeLeftSidebar);
  const [open, setOpen] = useState({ communities: true, explore: true });

  const toggle = (key) => setOpen((s) => ({ ...s, [key]: !s[key] }));

  return (
    <>
      {leftSidebarOpened && <div onClick={closeLeftSidebar} className="fixed md:hidden z-10 top-0 left-0 w-full h-full bg-black/5"></div>}
      <aside
        className={`lg:h-[calc(100vh-80px)] fixed lg:ml-10 top-0 h-screen lg:sticky lg:top-20 flex flex-col border-r border-border
        max-lg:bg-background z-50  transition-all duration-200
        ${leftSidebarOpened ? "w-64 translate-x-0" : "w-0 max-md:-translate-x-100 lg:w-16 overflow-hidden"}`}
      >
        {/* Header*/}
        <div className="flex items-center justify-between px-4 h-14 lg:hidden border-b border-border">
          {leftSidebarOpened && (
            <span className="flex items-center gap-2 font-semibold">
              <span className="h-6 w-6 rounded-full bg-orange-500" />
              Orbit
            </span>
          )}
          <button
            onClick={
              leftSidebarOpened ? closeLeftSidebar : openLeftSidebar
              // setCollapsed((c) => !c);
            }
            className="p-1.5 rounded hover:bg-muted text-neutral-400"
            aria-label="Toggle sidebar"
          >
            <ChevronLeft size={18} className={`transition-transform ${!leftSidebarOpened ? "rotate-180" : ""}`} />
          </button>
        </div>
        {/* Main nav */}
        <nav className="px-2 py-3 space-y-1">
          {mainNav.map(({ label, icon: Icon, to }) => (
            <Link
              to={to}
              key={label}
              onClick={window.innerWidth < 900 && closeLeftSidebar}
              className="flex items-center gap-3 w-full px-2.5 py-2 rounded-md
              hover:bg-muted"
            >
              <Icon size={18} className="shrink-0" />
              {leftSidebarOpened && <span>{label}</span>}
            </Link>
          ))}
        </nav>
        <div className="border-t border-slate-100 dark:border-neutral-900 mr-5" />
        {/* Collapsible */}
        {leftSidebarOpened && (
          <div className="flex-1 overflow-y-auto no-scrollbar px-2 py-3">
            {/* Explore */}
            <Section title="Explore" open={open.explore} onToggle={() => toggle("explore")}>
              <ul className="space-y-0.5 pl-1">
                <li>
                  <button
                    className="flex items-center gap-2.5 w-full px-2 py-1.5 rounded-md
                  hover:bg-muted text-sm"
                  >
                    <Flame size={16} /> Trending
                  </button>
                </li>
                <li>
                  <button
                    className="flex items-center gap-2.5 w-full px-2 py-1.5 rounded-md
                  hover:bg-muted text-sm"
                  >
                    <Users size={16} /> New communities
                  </button>
                </li>
                <li>
                  <button
                    className="flex items-center gap-2.5 w-full px-2 py-1.5 rounded-md
                  hover:bg-muted text-sm"
                  >
                    <Compass size={16} /> Browse all
                  </button>
                </li>
              </ul>
            </Section>
          </div>
        )}
        {/* Profile pinned bottom */}
        <div className="mt-auto border-t border-border p-2">
          <button className="flex items-center gap-3 w-full px-2 py-2 rounded-md hover:bg-muted">
            <UserCircle className="h-7 w-7 rounded-full text-gray-600" />
            {leftSidebarOpened && (
              <span className="flex flex-col items-start text-left min-w-0">
                <span className="text-sm truncate">{user?.name}</span>
                <span className="text-[11px] text-neutral-500">1.2k karma</span>
              </span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}

function Section({ title, open, onToggle, action, children }) {
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between px-2 py-1.5">
        <button
          onClick={onToggle}
          className="flex items-center gap-1.5 text-xs text-neutral-800 dark:text-neutral-200 font-semibold uppercase
            tracking-wide"
        >
          <ChevronDown size={14} className={`transition-transform ${open ? "" : "-rotate-90"}`} />
          {title}
        </button>
        {action}
      </div>
      {open && <div className="mt-1">{children}</div>}
    </div>
  );
}
