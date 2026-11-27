import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API } from "../../api/Axios";
import { Loader2, Bookmark, MessageSquare, RefreshCw, MessageCircle, Share, ArrowLeft, BookOpen, Bold, Italic } from "lucide-react";

import DotLoader from "@/components/Loaders/DotLoader";
import { useAuthStore } from "@/store/useAuthStore";
import Navbar from "@/components/Navbar";
import LikeBtn from "@/components/LikeBtn";
import LeftSidebar from "@/components/layout/LeftSidebar";

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { logged_in_User } = useAuthStore();

  const [post, setPost] = useState(null);
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // Fetch post
  useEffect(() => {
    const fetchPost = async () => {
      setLoading(true);
      try {
        const res = await API.get(`/api/posts/${id}`);
        setPost(res.data.post);
        setIsBookmarked(res.data.bookmarks?.includes(logged_in_User?._id) || false);
      } catch (error) {
        console.error("Failed to fetch post:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id, logged_in_User?._id]);

  // Fetch Recent posts
  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const res = await API.get(`/api/posts/recent`);
        setRecentPosts(res.data.posts);
      } catch (error) {
        console.error("Failed to fetch post:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  // Comment Controller
  const [commentContent, setCommentContent] = useState("");
  const [commentType, setCommentType] = useState("");
  const [fetchingComments, setFetchingComments] = useState(false);
  const [sendingComment, setSendingComment] = useState(false);
  const [comments, setComments] = useState([]);

  const submitComment = async (e) => {
    e.preventDefault();
    setSendingComment(true);

    try {
      const res = await API.post(`/api/comments`, {
        postId: post._id,
        user: post.user?._id || post.user,
        content: commentContent,
        type: commentType ? commentType : "comment",
      });

      console.log("RES DATA: ", res.data);
      fetchComments();
      setCommentContent("");
      setCommentType("");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to post comment");
    } finally {
      setSendingComment(false);
    }
  };

  const fetchComments = useCallback(async () => {
    setFetchingComments(true);
    try {
      const res = await API.get(`/api/comments/${post?._id}`);
      console.log("Comments API response:", res.data);
      setComments(res.data);
    } catch (error) {
      console.error("Failed to fetch comments:", error);
    } finally {
      setFetchingComments(false);
    }
  }, [post?._id]);

  useEffect(() => {
    if (!post?._id) return;
    fetchComments();
  }, [fetchComments, post?._id]);

  // Handle bookmark
  const handleBookmark = async () => {
    try {
      if (isBookmarked) {
        await API.delete(`/api/posts/${post._id}/bookmark`);
      } else {
        await API.post(`/api/posts/${post._id}/bookmark`);
      }
      setIsBookmarked(!isBookmarked);
    } catch (error) {
      console.error("Failed to toggle bookmark:", error);
    }
  };

  // Handle share
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: post.title,
        text: `Check out this post: ${post.title}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  };

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Calculate read time (rough estimate)
  const getReadTime = (content) => {
    if (!content) return "1 min read";
    const words = content.replace(/<[^>]*>/g, "").split(/\s+/).length;
    const minutes = Math.max(1, Math.ceil(words / 200));
    return `${minutes} min read`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <DotLoader />
      </div>
    );
  }

  if (!post || Object.keys(post).length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-muted">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Post not found</h2>
          <Link to="/" className="inline-block mt-4 text-emerald-600 hover:underline">
            Return to feed
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="font-display">
      <Navbar />
      <div className="relative flex justify-center">
        <aside>
          <LeftSidebar />
        </aside>
        {/* Main Content */}
        <div className="relative flex-1 max-w-3xl pt-5 mx-auto mb-1 max-md:px-3">
          <main className="justify-end flex-1">
            <div>
              <button
                onClick={() => navigate(-1)}
                className="items-center gap-2 px-4 hidden py-2 mb-5 transition-colors border rounded-lg border-border bg-muted hover:bg-gray-300 "
              >
                <ArrowLeft size={18} /> Back
              </button>
            </div>

            {/* Header */}
            <div className="">
              {/* Author info */}
              <div className="flex items-center gap-3 mb-1">
                <div className="flex items-center justify-center w-8 h-8 text-lg font-bold text-white bg-blue-400 rounded-full">
                  {post.user?.name?.charAt(0) || "U"}
                </div>
                <div>
                  <h3 className="font-semibold">{post.user?.name || "Anonymous"}</h3>
                  <p className="text-sm text-muted-foreground">@{post.user?.email || "user"}</p>
                </div>
              </div>

              <h1 className="mt-10 mb-3 text-lg md:text-2xl font-semibold capitalize max-sm:mb-2">{post.title}</h1>

              {post.image && (
                <div className="aspect-video mt-5">
                  <img src={post?.image.url} alt="" className="w-full h-full object-cover rounded-2xl" />
                </div>
              )}

              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {post.tags.map((tag, index) => (
                    <span key={index} className="px-3 py-1 text-xs rounded-full bg-primary/10 text-primary">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Content */}
            <div className="prose max-w-none dark:prose-invert [&_h2]:text-lg [&_h2]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-4 [&_blockquote]:border-blue-500 [&_blockquote]:p-1 [&_blockquote]:rounded [&_blockquote]:bg-muted [&_blockquote]:italic">
              <div dangerouslySetInnerHTML={{ __html: post.content }} />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 rounded bg-background">
              <LikeBtn postId={post._id} initialLikeCount={post.num_likes} />

              {/* Comments */}
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-muted hover:bg-gray-200 transition-colors text-sm font-medium">
                <MessageCircle size={17} strokeWidth={1.5} />
                <span>{comments.length}</span>
              </button>

              {/* Repost */}
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-muted hover:bg-gray-200 transition-colors text-sm font-medium">
                <RefreshCw size={18} strokeWidth={2} />
              </button>

              {/* Save */}
              <button
                onClick={handleBookmark}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-muted hover:bg-gray-200 transition-colors text-sm font-medium ${
                  isBookmarked ? "text-blue-600 bg-blue-50 hover:bg-blue-100" : "bg-gray-100 hover:bg-gray-200"
                }`}
              >
                <Bookmark size={18} strokeWidth={2} className={isBookmarked ? "fill-blue-600" : ""} />
                <span className="max-sm:hidden">Save</span>
              </button>

              {/* Share */}
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-muted hover:bg-gray-200 transition-colors text-sm font-medium"
              >
                <Share size={18} strokeWidth={2} />
                <span className="max-sm:hidden">Share</span>
              </button>
            </div>

            {/* Comment Section */}
            <div className="mt-8">
              {/* Write comment */}
              <section className="pt-6 border-t border-border">
                <form onSubmit={submitComment} className="w-full">
                  {/* User Header (Optional, to match your screenshot) */}
                  <h2 className="pl-1 text-lg font-semibold mb-3">Join Conversation</h2>

                  {/* The expanding container */}
                  <div
                    className={`bg-gray-50 dark:bg-gray-900 rounded-lg transition-all duration-200 flex flex-col border border-border ${
                      isFocused ? "dark:border-gray-700 p-3" : ""
                    }`}
                  >
                    <textarea
                      name="comment"
                      id="comment"
                      placeholder="What is your comment?"
                      value={commentContent}
                      onChange={(e) => setCommentContent(e.target.value)}
                      onFocus={() => setIsFocused(true)}
                      // Use h-10 when blurred, and h-32 when focused
                      className={`w-full bg-transparent outline-none resize-none transition-all duration-200 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 ${
                        isFocused ? "field-sizing-content resize-none max-h-100 " : "h-10 px-3 pt-2"
                      }`}
                    />

                    {/* Toolbar and Buttons (Only show when focused) */}
                    {isFocused && (
                      <div className="flex items-center justify-between mt-2 pt-2">
                        {/* Formatting Icons */}
                        <div className="flex items-center gap-4 text-gray-500 px-1">
                          <button type="button" className="hover:text-black dark:hover:text-white transition-colors">
                            <Bold size={18} strokeWidth={2.5} />
                          </button>
                          <button type="button" className="hover:text-black dark:hover:text-white transition-colors">
                            <Italic size={18} strokeWidth={2.5} />
                          </button>
                          <button type="button" className="hover:text-black dark:hover:text-white transition-colors">
                            <Link size={18} strokeWidth={2.5} />
                          </button>
                        </div>

                        {/* Cancel and Respond Buttons */}
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setIsFocused(false);
                              setCommentContent("");
                            }}
                            className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white px-2 py-1"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={sendingComment || !commentContent.trim()}
                            className="bg-gray-800 dark:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-1.5 rounded-full hover:bg-gray-500 transition-colors flex items-center justify-center"
                          >
                            {sendingComment ? <Loader2 size={16} className="animate-spin" /> : "Respond"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </form>
              </section>
              <section className="pb-5">
                <h2 className="mb-5 mt-20 text-lg font-bold">Responses ({comments.length})</h2>
                {fetchingComments ? (
                  <div className="flex flex-col gap-1">
                    <p className="w-full h-6 max-w-100 bg-muted animate-shimmer"></p>
                    <p className="w-[70%] max-w-70 h-3 bg-muted animate-shimmer"></p>
                    <p className="w-[50%] max-w-70 h-3 bg-muted animate-shimmer"></p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {comments.length === 0 ? (
                      <p className="italic text-muted-foreground">No comments yet. Be the first to share your thoughts!</p>
                    ) : (
                      comments.slice(0, 5).map((comment) => (
                        <div key={comment._id} className="p-4 border rounded-lg border-border">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex items-center justify-center w-8 h-8 text-sm font-bold text-white bg-blue-400 rounded-full">
                              {comment.user?.name?.charAt(0) || "U"}
                            </div>
                            <h2 className="text-sm font-medium">{comment.user?.name || "Anonymous"}</h2>
                            <span className="text-xs text-muted-foreground">{formatDate(comment.createdAt)}</span>
                          </div>
                          <p className="pl-10 text-sm italic">{comment.content}</p>
                        </div>
                      ))
                    )}

                    {comments.length > 5 && (
                      <button className="mt-2 text-sm text-blue-500 hover:underline">See all {comments.length} comments</button>
                    )}
                  </div>
                )}
              </section>
            </div>
          </main>
        </div>

        {/* Right Sidebar */}
        <aside className="hidden lg:block w-90 pt-5 px-3">
          <div className="space-y-6">
            {/* About the Post Card */}
            <div className="p-5 border rounded-xl border-border bg-card">
              <h3 className="flex items-center gap-2 mb-4 text-lg font-bold">
                <BookOpen size={20} className="text-blue-500" />
                About this post
              </h3>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Author</span>
                  <span className="font-medium">{post.user?.name || "Anonymous"}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Published</span>
                  <span className="font-medium">{formatDate(post.createdAt)}</span>
                </div>

                {post.updatedAt !== post.createdAt && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Last updated</span>
                    <span className="font-medium">{formatDate(post.updatedAt)}</span>
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Read time</span>
                  <span className="font-medium">{getReadTime(post.content)}</span>
                </div>

                <div className="pt-3 border-t border-border">
                  <div className="flex gap-2">
                    <span className="px-2 py-1 text-xs rounded-full bg-muted">#{post.category || "general"}</span>
                    {post.tags?.slice(0, 3).map((tag, i) => (
                      <span key={i} className="px-2 py-1 text-xs rounded-full bg-muted">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Related Posts — main content column, below comments */}
            <section className="mt-8">
              <h2 className="text-xl font-semibold mb-3">Related posts</h2>

              <ul className="space-y-2">
                {recentPosts?.length ? (
                  recentPosts.map((p) => (
                    <li key={p._id}>
                      <Link
                        to={`/posts/${p._id}`}
                        className="block rounded-lg bg-muted px-4 py-3  hover:bg-muted transition-colors border border-border"
                      >
                        {/* meta row */}
                        <p className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                          <span className="h-5 w-5 rounded-full bg-gray-300 grid place-items-center text-[10px] uppercase">
                            {p.user?.name?.[0] ?? "?"}
                          </span>

                          <span>{p.user?.name}</span>
                          <span>·</span>
                          <span>r/web dev</span>
                        </p>

                        {/* title */}
                        <h3 className="text-base font-semibold text-foreground line-clamp-2">{p.title}</h3>

                        {/* real excerpt, not lorem */}
                        {p.excerpt && <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{p?.excerpt}</p>}
                      </Link>
                    </li>
                  ))
                ) : (
                  <li className="rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground">No related posts yet.</li>
                )}
              </ul>
            </section>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default PostDetail;
