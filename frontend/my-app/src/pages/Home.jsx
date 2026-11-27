import React, { useEffect, useState } from "react";
import { Bookmark, MessageCircle, User, Share, RefreshCw, EllipsisVertical } from "lucide-react";
import { API } from "../api/Axios";
import { Link } from "react-router-dom";
import { ExploreSkeleton } from "../components/Loaders/Homepage.jsx";
import LikeBtn from "@/components/LikeBtn";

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
    <div className="pt-2 mt-5 max-md:px-3 text-foreground">
      <main className="">
        {/* LOADING STATE */}
        {loading ? (
          <ExploreSkeleton />
        ) : (
          posts.length > 0 && (
            <div className="grid grid-cols-1 max-w-2xl gap-2 mx-auto">
              {posts.map((p, i) => (
                <div key={i}>
                  <PostCard post={p} isPinned={false} />
                  {/* <hr className="my-1 text-border" /> */}
                </div>
              ))}
            </div>
          )
        )}
      </main>
    </div>
  );
};

// POST CARD COMPONENT
const PostCard = ({ post }) => {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const handleBookmark = () => {
    console.log("Bookmark Handler");
  };

  const handleShare = () => {
    console.log("Share Handler");
  };

  return (
    <article className="transition-all cursor-pointer duration-200 rounded-xl overflow-hidden hover:bg-gray-100/50 dark:hover:bg-neutral-800 p-3 border border-border">
      {/* Header */}
      <div className="flex items-center justify-between mb-1">
        <Link to={`/users/${post.user?._id}`} className="flex items-center gap-2">
          <div className="border border-border w-5 flex items-center justify-center h-5 rounded-full"></div>
          <p>{post.user.name}</p>
        </Link>

        <div className="flex items-center gap-2">
          <button className="px-3 py-1 bg-gray-800 text-white text-xs rounded-full">Follow</button>

          <EllipsisVertical className="text-gray-700 dark:text-gray-200" />
        </div>
      </div>

      <div className="">
        <Link to={`/posts/${post._id}`}>
          <div className="mb-2 mt-1">
            <h2 className="text-lg font-semibold  transition-colors line-clamp-3">{post.title}</h2>
          </div>
        </Link>
        {/* Image */}
        <Link to={`/posts/${post._id}`}>
          {post?.image ? (
            <div className="aspect-video max-h-120 overflow-hidden rounded-lg bg-gray-200">
              {post.image && <img src={post?.image?.url} alt="" className="aspect-square object-cover w-full h-full rounded-lg" />}
            </div>
          ) : (
            ""
          )}
        </Link>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 rounded mt-3">
          <LikeBtn postId={post._id} initialLikeCount={post.num_likes} />

          {/* Comments */}
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-muted hover:bg-gray-200 transition-colors text-sm font-medium">
            <MessageCircle size={17} strokeWidth={1.5} />
            <span>{10}</span>
          </button>

          {/* Repost */}
          <button className="flex items-center justify-center p-2 rounded-full bg-gray-100 dark:bg-muted hover:bg-gray-200 transition-colors">
            <RefreshCw size={18} strokeWidth={2} />
          </button>

          {/* Save */}
          <button
            onClick={handleBookmark}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors text-sm font-medium ${
              isBookmarked ? "text-blue-600 bg-blue-50 hover:bg-blue-100" : "bg-gray-100 dark:bg-muted hover:bg-gray-200"
            }`}
          >
            <Bookmark size={18} strokeWidth={2} className={isBookmarked ? "fill-blue-600" : ""} />
            <span className="max-sm:hidden">Save</span>
          </button>

          {/* Share */}
          <button
            onClick={() => handleShare()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-muted hover:bg-gray-200 transition-colors text-sm font-medium"
          >
            <Share size={18} strokeWidth={2} />
            <span className="max-sm:hidden">Share</span>
          </button>
        </div>
      </div>
    </article>
  );
};

export default Home;
