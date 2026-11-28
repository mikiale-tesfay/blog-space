import { API } from "@/api/Axios";

export const deletePost = async (postId) => {
  try {
    API.delete(`/api/posts/${postId}`);
  } catch (error) {
    console.log(error);
  }
};

export const archievePost = async (postId) => {
  try {
    API.delete(`/api/posts/${postId}/archieve`);
  } catch (error) {
    console.log(error);
  }
};

export const hidePost = async (postId) => {
  try {
    API.delete(`/api/posts/${postId}/hide`);
  } catch (error) {
    console.log(error);
  }
};
