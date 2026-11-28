import { useAuthStore } from "@/store/useAuthStore";
import { useState } from "react";
import { Link } from "react-router-dom";
import LikeBtn from "./LikeBtn";
import { Bookmark, EllipsisVertical, Eye, MessageCircle, Pencil, RefreshCw, RepeatIcon, Share, Trash } from "lucide-react";
import { usePostHook } from "@/hooks/usePostHook";
import FollowBtn from "./FollowBtn";
import { API } from "@/api/Axios";

// POST CARD COMPONENT
export const PostCard = ({ post, page }) => {
  const { savePost, deletePost, isDeleting } = usePostHook();
  const user = useAuthStore((s) => s.user);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [postModal, setPostModal] = useState(null);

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
    <article className="transition-all cursor-pointer duration-200 rounded-xl overflow-hidden hover:bg-gray-100/50 dark:hover:bg-neutral-800 border border-border">
      {/* Header */}
      <div className="flex items-center justify-between mb-1 px-3 py-3 border-b border-border">
        <Link to={`/users/${post.user?._id}`} className="flex items-center gap-2">
          <div className="border border-border w-5 flex items-center justify-center h-5 rounded-full"></div>
          <p>{post.user?.name}</p>
        </Link>

        <div className="flex items-center gap-2 relative">
          <FollowBtn userId={post.user?._id} page={page} />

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
      </div>

      <div className="p-3">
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

        <p className="mt-2 text-muted-foreground line-clamp-3">
          {post.content?.replace(/<[^>]*>/g, "") || "Lorem ipsum dolor sit amet, consectetur adipiscing elit..."}
        </p>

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
            onClick={() => savePost(post._id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors text-sm font-medium ${
              isBookmarked ? "text-blue-600 bg-blue-50 hover:bg-blue-100" : "bg-gray-100 dark:bg-muted hover:bg-gray-200"
            }`}
          >
            <Bookmark size={18} strokeWidth={2} className={isBookmarked ? "fill-blue-600" : ""} />
            <span className="max-sm:hidden">Save</span>
          </button>

          {/* Share */}
          <button
            onClick={() => handleShare(post._id)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-muted hover:bg-gray-200 transition-colors text-sm font-medium"
          >
            <Share size={18} strokeWidth={2} />
            <span className="max-sm:hidden">Share</span>
          </button>
        </div>
      </div>

      {postModal && <div onClick={() => setPostModal(null)} className="fixed top-0 left-0 z-2 w-screen h-screen bg-black/1"></div>}
    </article>
  );
};
