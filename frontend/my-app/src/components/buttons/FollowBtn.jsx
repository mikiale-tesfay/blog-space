import { API } from "@/api/Axios";
import { Loader2 } from "lucide-react";
import React, { useEffect, useState } from "react";

const FollowBtn = ({ userId, source }) => {
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(false);

  // check follow status
  useEffect(() => {
    const checkFollowStatus = async () => {
      try {
        const response = await API.get(`/api/follows/check/${userId}`);
        setIsFollowing(response.data.isFollowing);
      } catch (error) {
        console.error("Error checking follow status:", error);
      }
    };

    if (userId) checkFollowStatus();
  }, [userId]);

  const toggleFollow = async (id) => {
    setLoading(true);

    try {
      if (isFollowing) {
        await API.delete(`/api/follows/${id}/unfollow`);
        setIsFollowing(false);
      } else {
        await API.post("/api/follows", { userId: id });
        setIsFollowing(true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={() => toggleFollow(userId)}
      disabled={loading}
      className={`${source === "postCard" ? "rounded-full" : "px-4 rounded-lg py-2 text-sm"} w-full max-w-100 mx-auto  font-medium flex items-center justify-center gap-2 active:scale-[0.97] disabled:opacity-70 disabled:cursor-not-allowed

    ${isFollowing ? `${source === "postCard" ? "" : "bg-background text-slate-700 dark:text-gray-200 border border-border"}` : `${source === "postCard" ? "text-blue-600" : "bg-blue-600 text-white shadow-sm hover:bg-blue-500 hover:shadow-md"} `}
  `}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>{isFollowing ? "Unfollow" : "+ Follow"}</>}
    </button>
  );
};

export default FollowBtn;
