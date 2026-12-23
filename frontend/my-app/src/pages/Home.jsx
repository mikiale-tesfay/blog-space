import React, { useEffect, useState } from "react";
import { API } from "../api/Axios";
import { ExploreSkeleton } from "../components/Loaders/Homepage.jsx";
import { PostCard } from "@/components/PostCard";
import RightSidebar from "@/components/layout/RightSidebar";

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        const resp = await API.get("/api/posts");
        setPosts(resp.data.posts);
      } catch (error) {
        setError(error.response?.data?.message || "Failed to fetch posts");
        console.log("MSG: ", error.response?.data?.message);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center w-full">
        <h2 className="text-red-500 text-lg">{error}</h2>
      </div>
    );
  }

  return (
    <div className="flex items-start justify-between">
      <div className="pt-2 mt-5 max-md:px-3 mx-auto text-foreground">
        <main className="">
          {/* LOADING STATE */}
          {loading ? (
            <div className="w-full">
              <ExploreSkeleton />
            </div>
          ) : (
            posts.length > 0 && (
              <div className="grid grid-cols-1 max-w-2xl gap-4 mx-auto">
                {posts.map((p, i) => (
                  <div key={i}>
                    <PostCard post={p} page="hom" />
                  </div>
                ))}
              </div>
            )
          )}
        </main>
      </div>

      <RightSidebar />
    </div>
  );
};

export default Home;
