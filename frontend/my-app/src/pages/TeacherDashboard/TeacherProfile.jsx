import { useAuthStore } from "@/store/useAuthStore";
import React from "react";

const TeacherProfile = () => {
  const user = useAuthStore((s) => s.user);
  return (
    <div>
      <h2>Name: {user?.name}</h2>
      <h2>Subject: {user?.name}</h2>
      <h2>classes: </h2>
    </div>
  );
};

export default TeacherProfile;
