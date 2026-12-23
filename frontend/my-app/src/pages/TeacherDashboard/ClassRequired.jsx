import React from "react";
import { Link } from "react-router-dom";

const ClassRequired = () => (
  <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center">
    <p className="text-gray-500">Select a class to manage its content.</p>
    <Link to="/teacher/select" className="px-5 py-3 bg-teal-600 text-white rounded">
      Select Class
    </Link>
  </div>
);

export default ClassRequired;
