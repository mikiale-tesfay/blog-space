import { API } from "@/api/Axios";
import RightSidebar from "@/components/layout/RightSidebar";
import { ExploreSkeleton } from "@/components/Loaders/Homepage";
import { PostCard } from "@/components/PostCard";
import { FileSignatureIcon, FireExtinguisherIcon } from "lucide-react";
import React, { useEffect, useState } from "react";

const SavedPosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState([]);

  useEffect(() => {
    try {
      setLoading(true);
      const fetchPosts = async () => {
        const res = await API.get(`/api/posts/saved-posts`);
        setPosts(res.data?.posts);
      };
      fetchPosts();
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div className="flex items-start justify-between">
      <div className="pt-2 mt-5 max-md:px-3 mx-auto text-foreground">
        <main className="">
          {/* LOADING STATE */}
          {loading ? (
            <ExploreSkeleton />
          ) : !loading && posts?.length === 0 ? (
            <div className="min-h-90 flex items-center justify-center flex-col">
              <FileSignatureIcon size={100} className="text-gray-500" />
              <h2 className="text-geat-500 mt-5">You Don't have any saved post.</h2>
            </div>
          ) : (
            posts.length > 0 && (
              <div className="grid grid-cols-1 max-w-2xl gap-2 mx-auto">
                {posts.map((p, i) => (
                  <div key={i}>
                    <PostCard post={p} />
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

export default SavedPosts;
