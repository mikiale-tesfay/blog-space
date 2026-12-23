import React from "react";
import { Outlet } from "react-router-dom";

import Navbar from "../Navbar";
import LeftSidebar from "./LeftSidebar";
import RightSidebar from "./RightSidebar";
import StudentSidebar from "./StudentSidebar";

const HomeLayout = () => {
  return (
    <div className="bg-background">
      <StudentSidebar />
      <div className="flex justify-between items-start">
        <LeftSidebar />
        <div className="flex-1 px-0 bg-background">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default HomeLayout;
