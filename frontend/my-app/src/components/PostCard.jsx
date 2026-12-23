import { useAuthStore } from "@/store/useAuthStore";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import LikeBtn from "./buttons/LikeBtn";
import {
  Bookmark,
  EllipsisVertical,
  Eye,
  Heart,
  LucideSend,
  MessageCircle,
  Pencil,
  RefreshCw,
  RepeatIcon,
  Send,
  ThumbsUp,
  Trash,
} from "lucide-react";
import { usePostHook } from "@/hooks/usePostHook";
import FollowBtn from "./buttons/FollowBtn";

// POST CARD COMPONENT
export const PostCard = ({ post }) => {
  const { savePost, deletePost, isDeleting } = usePostHook();
  const user = useAuthStore((s) => s.user);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [postModal, setPostModal] = useState(null);

  // Place Holder
  useEffect(() => {
    const bookmarkFunction = () => {
      setIsBookmarked(false);
    };
    bookmarkFunction();
  }, []);

  // Handle share
  const handleShare = (postId) => {
    if (navigator.share) {
      navigator.share({
        title: post.title,
        text: `Check out this post: ${post.title}`,
        url: window.location + `posts/${postId}`,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  };

  return (
    <article className="transition-all cursor-pointer duration-200 rounded-md overflow-hidden border border-border">
      {/* Header */}
      <header className="flex items-center justify-between px-3 border- border-border pt-2 pb-2">
        <Link to={`/users/${post.user?._id}`} className="flex items-start gap-3">
          <div className="border border-border w-12 flex items-center justify-center h-12 rounded-full text-4xl">👮🏻‍♀️</div>
          <div>
            <p className="font-semibold">{post.user?.name}</p>
            <p className="text-sm text-gray-900/60">{post.user?.email}</p>
          </div>
        </Link>

        <div className="flex items-center gap-2 relative">
          <FollowBtn userId={post.user?._id} source="postCard" />

          <EllipsisVertical onClick={() => setPostModal(post._id)} className="text-gray-700 dark:text-gray-200" />

          {postModal === post._id && (
            <div className="absolute z-40 top-8 right-0 p-2 min-w-35 rounded-xl bg-white shadow-xl flex flex-col">
              <span className="flex items-center gap-2">
                <RepeatIcon size={18} /> Report
              </span>
              <span className="flex items-center gap-2">
                <Eye size={18} /> Hide Post
              </span>

              {user?._id === post.user?._id && (
                <span onClick={() => deletePost(post._id)} className={`${isDeleting(post?._id) ? "bg-red-500" : ""} flex items-center gap-2`}>
                  <Trash size={18} /> Delete Post
                </span>
              )}

              {user?._id === post.user?._id && (
                <Link to={`/posts/${post._id}/edit`} onClick={() => deletePost(post._id)} className="flex items-center gap-2">
                  <Pencil size={18} /> Edit Post
                </Link>
              )}
            </div>
          )}
        </div>
      </header>

      <div className="px-3 pt-0">
        <Link to={`/posts/${post._id}`}>
          <div className="mb-2 mt-1">
            <h2 className="text-lg font-semibold  transition-colors line-clamp-3">{post.title}</h2>
          </div>
        </Link>

        <p className="mt-2 text-muted-foreground line-clamp-3 text-lg text-gray-800 dark:text-gray-300">
          {post.content?.replace(/<[^>]*>/g, "") || "Lorem ipsum dolor sit amet, consectetur adipiscing elit..."}
        </p>
      </div>

      {/* Image */}
      <Link to={`/posts/${post._id}`} className="">
        {post?.image ? (
          <div className="aspect-video max-h-120 overflow-hidden px-2 py-1.5">
            {post.image && <img src={post?.image?.url} alt="" className="aspect-square object-cover rounded w-full h-full" />}
          </div>
        ) : (
          ""
        )}
      </Link>

      <section className="flex items-center justify-between p-2">
        <div className="flex items-center">
          <span className="bg-blue-500 text-white border-2 border-white p-0.5 rounded-full">
            <ThumbsUp size={12} fill="white" />
          </span>
          <span className="bg-pink-600 border-2 border-white text-white p-0.5 rounded-full -ml-1.5">
            <Heart size={12} fill="white" />
          </span>
          <span className="bg-green-600 border border-white text-white p-0.5 rounded-full -ml-1.5">
            <Send size={12} fill="white" />
          </span>
          <span className="ml-2 text-gray-500 text-sm">47</span>
        </div>

        <span className="text-gray-400 text-sm">4 comments</span>
      </section>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 mt-3 p-2 border-t border-border">
        <LikeBtn postId={post._id} initialLikeCount={post.num_likes} />

        {/* Comments */}
        <button className="flex items-center gap-1 px-3 py-1.5 rounded hover:bg-gray-200 dark:hover:bg-muted transition-colors text-sm font-medium">
          <MessageCircle size={15} strokeWidth={1.5} />
          <span className="max-sm:hidden">Comment</span>
        </button>

        {/* Repost */}
        <button className="flex gap-1 items-center justify-center px-3 py-1  rounded dark:hover:bg-muted hover:bg-gray-200 transition-colors">
          <RefreshCw size={15} strokeWidth={2} />
          <span className="max-sm:hidden">Repost</span>
        </button>

        {/* Save */}
        <button
          onClick={() => savePost(post._id)}
          className={`flex items-center gap-1 px-3 py-1.5 rounded transition-colors text-sm font-medium ${
            isBookmarked ? "text-blue-600 bg-blue-50 hover:bg-blue-100" : "hover:bg-gray-200 dark:hover:bg-muted"
          }`}
        >
          <Bookmark size={18} strokeWidth={2} className={isBookmarked ? "fill-blue-600" : ""} />
          <span className="max-sm:hidden">Save</span>
        </button>

        {/* Share */}
        <button
          onClick={() => handleShare(post._id)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded hover:bg-gray-200 dark:hover:bg-muted transition-colors text-sm font-medium"
        >
          <LucideSend size={15} strokeWidth={2} />
          <span className="max-sm:hidden">Share</span>
        </button>
      </div>

      {postModal && <div onClick={() => setPostModal(null)} className="fixed top-0 left-0 z-2 w-screen h-screen bg-black/1"></div>}
    </article>
  );
};
