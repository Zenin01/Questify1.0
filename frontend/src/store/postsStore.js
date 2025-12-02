import { create } from 'zustand'
import { mockPosts } from '../data/mockData'

export const usePostsStore = create((set, get) => ({
  posts: mockPosts,
  loading: false,

  addPost: (post) => {
    set((state) => ({
      posts: [post, ...state.posts],
    }))
  },

  upvotePost: (postId) => {
    set((state) => ({
      posts: state.posts.map((post) =>
        post.id === postId
          ? { ...post, upvotes: post.upvotes + 1, userVoted: 'up' }
          : post
      ),
    }))
  },

  downvotePost: (postId) => {
    set((state) => ({
      posts: state.posts.map((post) =>
        post.id === postId
          ? { ...post, downvotes: post.downvotes + 1, userVoted: 'down' }
          : post
      ),
    }))
  },

  addComment: (postId, comment) => {
    set((state) => ({
      posts: state.posts.map((post) =>
        post.id === postId
          ? { ...post, comments: post.comments + 1 }
          : post
      ),
    }))
  },
}))

