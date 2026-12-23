import { API } from "@/api/Axios";
import { useAuthStore } from "@/store/useAuthStore";
import { Toast } from "radix-ui";
import { useState } from "react";

export const usePostHook = () => {
  const [saving, setSaving] = useState({});
  // const [isSaved, setisSaved] = useState({});
  const [deleting, setDeleting] = useState({});
  const [archieving, setArchieving] = useState({});
  const [hidding, setHidding] = useState({});

  const user = useAuthStore((s) => s.user);

  // Check If Post Is Saved

  const savePost = async (postId) => {
    if (!user) {
      setSaving((prev) => ({ ...prev, [postId]: false }));
      return;
    }

    try {
      setSaving((prev) => ({ ...prev, [postId]: true }));
      const res = await API.post(`/api/posts/saved-posts`, { postId, userId: user?._id });
      const msg = res.data?.message;
      alert(msg);

      // alert(res);
    } catch (error) {
      alert(error.response?.data?.message);
      console.log(error);
    } finally {
      setSaving((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const deletePost = async (postId) => {
    if (!user) {
      setDeleting(false);
      return;
    }

    try {
      setDeleting(true);
      const res = await API.delete(`/api/posts/${postId}`);
      alert(res.data.message);
    } catch (error) {
      console.log(error);
    } finally {
      setDeleting(false);
    }
  };

  const archievePost = (postId) => {
    if (!user) {
      setDeleting(false);
      return;
    }

    try {
      setArchieving(true);
      const res = API.delete(`/api/posts/${postId}/archieve`);
      Toast(res.message);
    } catch (error) {
      console.log(error);
    } finally {
      setArchieving(false);
    }
  };

  const hidePost = (postId) => {
    if (!user) {
      setDeleting(false);
      return;
    }

    try {
      setHidding(true);
      const res = API.delete(`/api/posts/${postId}/hide`);
      Toast(res.message);
    } catch (error) {
      console.log(error);
    } finally {
      setHidding(false);
    }
  };

  return {
    savePost,
    deletePost,
    archievePost,
    hidePost,

    isSaving: (postId) => !!saving[postId],
    // isSaved: (postId) => !!isSaved[postId],

    isDeleting: (postId) => !!deleting[postId],
    isHiding: (postId) => !!hidding[postId],
    isArchieving: (postId) => !!archieving[postId],
  };
};
