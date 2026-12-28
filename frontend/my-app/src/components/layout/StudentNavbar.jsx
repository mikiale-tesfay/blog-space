import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, BookOpen, Users, MessageCircle, Bell, Menu, X, User, BarChart3, Bookmark, Settings, LogOut, ChevronDown, Search } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

const NAV_ITEMS = [
  { path: "/student-dashboard/home", label: "Home", icon: Home, match: (p) => p === "/student-dashboard/home" || p === "/student-dashboard/" },
  { path: "/campus/community", label: "Community", icon: Users, match: (p) => p.startsWith("/campus/community"), newTab: true },
  { path: "/student-dashboard/messages", label: "Messages", icon: MessageCircle, match: (p) => p.startsWith("/student-dashboard/messages") },
];

const AVATAR_MENU = [
  { label: "Profile", icon: User, to: "/student-dashboard/profile" },
  { label: "My Progress", icon: BarChart3, to: "/student-dashboard/progress" },
  { label: "Bookmarks", icon: Bookmark, to: "/student-dashboard/bookmarks" },
  { label: "Settings", icon: Settings, to: "/student-dashboard/settings" },
];

/* Components */
const NavLink = ({ to, label, isActive, onClick, newTab }) => (
  <a
    href={to}
    {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    onClick={onClick}
    className={[
      "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 whitespace-nowrap",
      isActive ? "bg-blue-50 text-blue-900 font-semibold" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
    ].join(" ")}
  >
    <span>{label}</span>
  </a>
);

const NotificationBell = ({ unreadCount = 0 }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
          <div className="border-b border-gray-100 px-4 py-3">
            <p className="text-sm font-semibold text-gray-900">Notifications</p>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {/* Replace with real notification items */}
            <div className="px-4 py-6 text-center text-sm text-gray-500">No new notifications</div>
          </div>
        </div>
      )}
    </div>
  );
};

const AvatarMenu = () => {
  const navigate = useNavigate();
  const logoutUser = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const initials = (user.name || "S")
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 rounded-full p-0.5 transition-colors hover:bg-gray-100"
        aria-label="Account menu"
      >
        {user.avatarUrl ? (
          <img src={user.avatarUrl} alt={user.name} className="h-8 w-8 rounded-full object-cover" />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-900 text-xs font-bold text-white">{initials}</span>
        )}
        <ChevronDown className="h-4 w-4 text-gray-500" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
          <div className="border-b border-gray-100 px-4 py-2">
            <p className="truncate text-sm font-semibold text-gray-900">{user.name}</p>
            <p className="truncate text-xs text-gray-500">{user.email || "student@school.edu"}</p>
          </div>
          {AVATAR_MENU.map(({ label, icon: Icon, to }) => (
            <Link
              key={label}
              to={to}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              <Icon className="h-4 w-4 text-gray-500" />
              {label}
            </Link>
          ))}
          <div className="my-1 border-t border-gray-100" />
          <h2 className="text-xs px-4 text-gray-500">{user?.name}</h2>
          <button
            onClick={() => {
              logoutUser();
              setOpen(false);
              navigate("/");
              // TODO: call logout
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
};

/* Main navbar  */
const StudentNavbar = ({ unreadNotifications = 0 }) => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    const init = () => {
      setMobileMenuOpen(false);
    };
    init();
  }, [location.pathname]);

  const isActive = (item) => item.match?.(location.pathname) ?? location.pathname === item.path;

  return (
    <>
      {/* <span className="h-10 bg-black flex items-center gap-4 text-white font-sans"></span> */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between gap-3 px-3 py-2.5 md:px-4">
          {/* Left: mobile menu + logo */}
          <div className="flex items-center flex-1 gap-2">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100 md:hidden"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/" className="font-mono text-xl font-bold text-yellow-900">
              Student.Portal
            </Link>

            {/* Searchbar */}
            <div className="relative w-full max-w-xl ml-4">
              <input
                type="search"
                name="search"
                id="search"
                placeholder="Search on orbit"
                className="p-2 w-full py-1.75 md:py-2 focus:outline-none border bg-gray-200 dark:bg-neutral-800 pl-9 border-border rounded-full shrink"
              />

              <Search size={20} className="absolute top-3 md:top-3.5 left-3 text-gray-500" />
            </div>
          </div>

          {/* Right: notifications + avatar */}
          <div className="flex items-center gap-1">
            <nav className="hidden items-center gap-1 md:flex ml-8">
              {NAV_ITEMS.map((item) => (
                <NavLink key={item.path} to={item.path} icon={item.icon} label={item.label} isActive={isActive(item)} newTab={item.newTab} />
              ))}
            </nav>
            <NotificationBell unreadCount={unreadNotifications} />
            <AvatarMenu />
          </div>
        </div>

        {/* Mobile panel */}
        {mobileMenuOpen && (
          <>
            <div className="fixed inset-0 top-0 z-40 bg-black/20 md:hidden" onClick={() => setMobileMenuOpen(false)} />
            <nav className="absolute left-0 right-0 z-50 border-b border-gray-200 bg-white px-3 py-3 shadow-lg md:hidden">
              <div className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    icon={item.icon}
                    label={item.label}
                    isActive={isActive(item)}
                    onClick={() => setMobileMenuOpen(false)}
                  />
                ))}
              </div>
            </nav>
          </>
        )}
      </header>
    </>
  );
};

export default StudentNavbar;
