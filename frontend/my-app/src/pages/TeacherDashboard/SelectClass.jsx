import { useSelectStore } from "@/store/store";
import React from "react";
import { Link } from "react-router-dom";

const SelectClass = ({ classes, onclose }) => {
  const selectedClass = useSelectStore((s) => s.selectedClass);
  const setClass = useSelectStore((s) => s.setClass);

  // Fetch Teacher Classes

  return (
    <div className="max-w-4xl mx-auto min-h-screen flex flex-col justify-center gap-2 items-center">
      <div className="flex flex-col gap-4">
        {classes.map((c) => (
          <button
            onClick={() => setClass(c._id)}
            key={c._id}
            className={`p-2 text-start text-lg bg-white dark:bg-slate-800 border-2 ${c._id === selectedClass ? "border-black font-bold" : "border-transparent hover:border-black text-slate-700 dark:text-slate-200"}  shadow-sm hover:shadow-lg cursor-pointer transition-all duration-300 group`}
          >
            {c.name}
          </button>
        ))}
        <div className="text-end">
          <Link onClick={onclose} to={`/teacher-dashboard?class=${selectedClass}`} className="px-4 py-2 bg-blue-700 text-white mt-5 ml-auto">
            Continue To Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SelectClass;
