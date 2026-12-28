import React from "react";
import { Construction } from "lucide-react";

const PlaceholderPage = ({ title = "Page", description }) => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400 mb-4">
      <Construction className="h-7 w-7" />
    </div>
    <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
    <p className="mt-2 text-sm text-gray-500 max-w-sm">
      {description || "This section is coming soon."}
    </p>
  </div>
);

export default PlaceholderPage;
