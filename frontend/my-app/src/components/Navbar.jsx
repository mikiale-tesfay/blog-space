import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { LogOut, Plus, User, X, Settings, Search, Menu, LayoutDashboard, PlusCircle, FingerprintPattern, Orbit } from "lucide-react";
import ThemeToggle from "@/context/Toggle";
import { useToggleStore } from "@/store/toggle";

// import HomeLeftbar from "./layout/HomeLeftbar";
// import { useDispatch, useSelector } from "react-redux";
// import { logOut, user } from "@/features/store";

export const Navbar = () => {
  const leftSidebarOpened = useToggleStore((s) => s.leftSidebarOpened);
  const openLeftSidebar = useToggleStore((s) => s.openLeftSidebar);
  const closeLeftSidebar = useToggleStore((s) => s.closeLeftSidebar);
  const toggleLeftSidebar = () => (leftSidebarOpened ? closeLeftSidebar() : openLeftSidebar());

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  // const dispatch = useDispatch();
  const [popupOpened, setPopupOpened] = useState(false);

  const dashboardLink = user?.role === "user" ? "/user-dashboard" : user?.role === "teacher" ? "/teacher-homepage" : "/student-dashboard";

  return (
    <div className="sticky top-0 z-40 lg:z-50">
      <nav className="py-3 border-b  h-20 bg-white shadow dark:bg-background/95 backdrop-blur-md border-border ">
        <div>
          {/* Desktop Header */}
          <div className="flex items-center justify-between px-4 pl-3 gap-4">
            <div className="flex items-center">
              <div onClick={toggleLeftSidebar} className="flex md:hidden items-center gap-1.5 p-2 hover:bg-muted active:bg-muted cursor-pointer">
                <Menu size={18} />
              </div>

              <span className="flex items-center gap-2 font-semibold max-sm:hidden">
                <Orbit className="h-6 w-6 text-amber-700" />
                Orbit
              </span>
            </div>

            {/* Searchbar */}
            <div className="relative w-full max-w-2xl">
              <input
                type="search"
                name="search"
                id="search"
                placeholder="Search on orbit"
                className="p-2 w-full py-1.75 md:py-2.5 focus:outline-none border bg-gray-200 dark:bg-neutral-800 pl-9 border-border rounded-full shrink"
              />

              <Search size={16} className="absolute top-3 md:top-3.5 left-3 text-gray-500" />
            </div>

            {/* right Navbar */}
            <div className="flex items-center gap-1 justify-end">
              {/* Navigation */}
              <div className="flex items-center gap-5">
                <Link to={"/student-dashboard"} className="">
                  Dashboard
                </Link>
                <div className="items-center hidden gap-2 lg:flex">
                  <Link
                    to={"/users"}
                    className="px-5 py-1.5  font-medium transition rounded-2xl border border-border cursor-pointer bg-slate-100 dark:bg-muted hover:bg-muted/70"
                  >
                    People
                  </Link>
                </div>

                <div className="flex items-center gap-1 group">
                  {user ? (
                    <div className="relative flex items-center gap-5 ml-1">
                      <Link
                        to="/create-post"
                        className="hidden px-4 py-2 text-sm font-medium text-white transition-colors bg-black rounded-full md:flex"
                      >
                        <Plus size={16} /> Post
                      </Link>

                      {/* <Search size={20} className="text-gray-800 large:text-gray-100 sm:hidden" /> */}
                      <button
                        onClick={() => setPopupOpened(!popupOpened)}
                        className="flex relative items-center justify-center transition rounded-full cursor-pointer"
                      >
                        {user.profile_img ? (
                          <div className="text-gray-500 rounded-full w-10 h-10 border-border border flex items-center justify-center">
                            <img src={user?.profile_img?.url} alt="" className="object-cover w-8 h-8 rounded-full aspect-square" />
                          </div>
                        ) : (
                          <div className="p-2 w-10 h-10 border-border border flex items-center justify-center text-gray-500 bg-background rounded-full">
                            <User size={20} />
                          </div>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Link to={"/auth/login"} className="flex rounded-full text-sm items-center gap-1 px-4 py-1 pb-1.5 rounde bg-black  text-white">
                        Signin
                      </Link>
                    </div>
                  )}

                  {popupOpened && <div onClick={() => setPopupOpened(false)} className="fixed z-30 top-0 left-0 w-full h-screen"></div>}

                  {/* profile Popup */}
                  {popupOpened && (
                    <div className="absolute z-40 mt-2 overflow-hidden bg-white border rounded-lg shadow dark:bg-background w-60 min-h-80 border-border right-7 top-12">
                      <Link
                        to={`users/${user?._id}`}
                        onClick={() => setPopupOpened(false)}
                        className="flex items-center w-full gap-2 px-2.5 py-3 text-sm text-left cursor-pointer border-border hover:bg-muted active:bg-muted"
                      >
                        {user?.profile_img ? (
                          <img src={user.profile_img?.url} alt={user.name} className="w-5 h-5 rounded-full" />
                        ) : (
                          <User size={16} />
                        )}{" "}
                        Profile
                      </Link>

                      <Link
                        to={"/settings"}
                        onClick={() => setPopupOpened(false)}
                        className="flex items-center w-full gap-2 px-4 py-3 text-sm text-left cursor-pointer border-border hover:bg-muted active:bg-muted"
                      >
                        <Settings size={16} /> Settings
                      </Link>

                      <div className="flex items-center w-full gap-1 px-4 py-3 cursor-pointer border-border hover:bg-muted active:bg-muted">
                        <div className="w-full">
                          <ThemeToggle />
                        </div>
                        <p className="absolute text-sm z-0 mb-1 left-11">ToggleTheme</p>
                      </div>

                      {user && user?.role !== "user" && (
                        <Link
                          className="flex items-center w-full gap-2 px-4 py-3 text-sm text-left cursor-pointer border-border hover:bg-muted active:bg-muted"
                          to={dashboardLink}
                        >
                          <LayoutDashboard size={16} />
                          Dashboard
                        </Link>
                      )}

                      {user && (
                        <Link
                          className="flex md:hidden items-center w-full gap-2 px-4 py-3 text-sm text-left cursor-pointer border-border hover:bg-muted active:bg-muted"
                          to={"/create-post"}
                        >
                          <PlusCircle size={18} />
                          Post
                        </Link>
                      )}

                      <Link
                        to={"/community"}
                        onClick={() => setPopupOpened(false)}
                        className="flex items-center w-full gap-2 px-4 py-3 text-sm text-left cursor-pointer border-border active:bg-muted hover:bg-muted"
                      >
                        Join Our Comunity
                      </Link>

                      <button
                        onClick={() => {
                          logout();
                          setPopupOpened(false);
                        }}
                        className="flex items-center w-full gap-2 px-4 py-3 text-sm text-left cursor-pointer border-border hover:bg-muted active:bg-muted"
                      >
                        <LogOut size={16} /> Logout
                      </button>

                      <div className="flex items-start w-full gap-3 rounded-b justify-star border-t border-border">
                        <div className="flex items-center justify-between w-full borde border-border px-3 pb-1 rounded-lg">
                          <div>
                            <h2 className="mt-1 font-bold">{user?.name}</h2>
                            <p className="text-neutral-500 dark:text-gray-300 ml-1 text-xs">{user?.email}</p>
                          </div>
                          <button className="p-1 border border-gray-300 rounded dark:border-border text-gray-500">
                            <X size={15} onClick={() => setPopupOpened(false)} className="cursor-pointer" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Navbar;
