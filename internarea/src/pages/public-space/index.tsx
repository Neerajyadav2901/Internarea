import React, { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { selectuser } from "@/Feature/Userslice";
import { toast } from "react-toastify";
import { Heart, MessageCircle, Share2, Send, Image as ImageIcon } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function PublicSpace() {
  const { t } = useLanguage(); 
  const user = useSelector(selectuser); 
  const [posts, setPosts] = useState<any[]>([]);
  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [commentInputs, setCommentInputs] = useState<{ [key: string]: string }>({});

  // ====== SAFE API URL LOGIC ======
  const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  const baseUrl = rawApiUrl.endsWith('/') ? rawApiUrl.slice(0, -1) : rawApiUrl;
  // ================================

  const fetchPosts = async () => {
    try {
      const res = await axios.get(`${baseUrl}/api/post`);
      if (res.data) {
        setPosts(res.data);
      }
    } catch (error: any) { 
      console.error("Error fetching posts details:", error.message || error); 
    }
  };

  useEffect(() => { 
    fetchPosts(); 
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return toast.error("Please login to create a post");
    if (!content.trim()) return toast.error("Post content cannot be empty");

    try {
      setLoading(true);
      await axios.post(`${baseUrl}/api/post/create`, {
        userId: user.uid,
        content,
        mediaUrl,
        mediaType: mediaUrl ? "image" : "none",
      });
      toast.success("Post uploaded successfully!");
      setContent(""); 
      setMediaUrl(""); 
      fetchPosts();
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to create post");
    } finally { 
      setLoading(false); 
    }
  };

  const handleLike = async (postId: string) => {
    if (!user) return toast.error("Login to like posts");
    try {
      await axios.put(`${baseUrl}/api/post/like/${postId}`, {
        userId: user.uid,
      });
      fetchPosts();
    } catch (error) {
      toast.error("Failed to like post");
    }
  };

  const handleShare = async (postId: string) => {
    try {
      await axios.put(`${baseUrl}/api/post/share/${postId}`);
      toast.success("Post shared successfully!");
      fetchPosts();
    } catch (error) {
      toast.error("Failed to share post");
    }
  };

  const handleComment = async (postId: string) => {
    if (!user) return toast.error("Login to comment");
    const text = commentInputs[postId];
    if (!text?.trim()) return;

    try {
      await axios.post(`${baseUrl}/api/post/comment/${postId}`, {
        userId: user.uid,
        text,
      });
      setCommentInputs({ ...commentInputs, [postId]: "" });
      fetchPosts();
    } catch (error) {
      toast.error("Failed to post comment");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">{t.communitySpace || "Community Space 🌍"}</h1>
          <p className="text-sm text-gray-600">{t.communitySub || "Share updates, photos, and connect with peers."}</p>
        </div>

        {/* Create Post Box */}
        {user ? (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <form onSubmit={handleCreatePost}>
              <div className="flex space-x-4">
                <img src={user.photo || "/logo.png"} alt="User" className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <textarea 
                    value={content} 
                    onChange={(e) => setContent(e.target.value)} 
                    placeholder={t.postPlaceholder || `What's on your mind?`} 
                    className="w-full text-black p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" 
                    rows={3} 
                  />
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex-1 mr-4 flex items-center border rounded-lg px-3">
                      <ImageIcon className="h-5 w-5 text-gray-400" />
                      <input 
                        type="text" 
                        value={mediaUrl} 
                        onChange={(e) => setMediaUrl(e.target.value)} 
                        placeholder="Image URL (Optional)" 
                        className="w-full text-black p-2 border-none focus:ring-0 outline-none text-sm" 
                      />
                    </div>
                    <button type="submit" disabled={loading} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50">
                      {loading ? "..." : (t.postButton || "Post")}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8 text-center text-blue-600 font-medium">
            {t.loginToPost || "Please login from the navbar to post and interact."}
          </div>
        )}

        {/* Feed */}
        <div className="space-y-6">
          {posts.map((post) => (
            <div key={post._id} className="bg-white rounded-lg shadow-sm p-6">
              {/* Profile Header */}
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-lg">
                  {post.user?.name ? post.user.name.charAt(0) : "U"}
                </div>
                <div className="ml-3">
                 <p className="text-sm font-semibold text-gray-900">{post.user?.name || "Anonymous User"}</p>
                 <p className="text-xs text-gray-500">
                    {new Date(post.createdAt).toLocaleDateString()} at {new Date(post.createdAt).toLocaleTimeString()}
                 </p>
                </div>
              </div>

              <p className="text-gray-800 mb-4 whitespace-pre-wrap">{post.content}</p>
              {post.mediaUrl && <img src={post.mediaUrl} alt="media" className="w-full object-cover max-h-96 rounded-lg mb-4" />}

              <div className="flex items-center gap-6 pt-4 border-t border-gray-100">
                <button onClick={() => handleLike(post._id)} className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${post.likes.includes(user?.uid) ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'}`}>
                  <Heart className={`w-5 h-5 ${post.likes.includes(user?.uid) ? 'fill-current' : ''}`} /> 
                  {post.likes.length} {t.likes || "Likes"}
                </button>
                <button className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-600">
                  <MessageCircle className="w-5 h-5" /> {post.comments.length} {t.comments || "Comments"}
                </button>
                <button onClick={() => handleShare(post._id)} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-green-600 ml-auto">
                  <Share2 className="w-5 h-5" /> {post.shares} {t.shares || "Shares"}
                </button>
              </div>

              {/* Comments */}
              <div className="mt-4 pt-4 border-t border-gray-50">
                {post.comments.length > 0 && (
                  <div className="mb-4 space-y-3">
                    {post.comments.map((c: any, idx: number) => (
                      <div key={idx} className="bg-gray-50 p-3 rounded-lg text-sm">
                        <span className="font-semibold text-gray-900 mr-2">{c.user?.name || "User"}:</span>
                        <span className="text-gray-700">{c.text}</span>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Add Comment Input */}
                {user && (
                  <div className="flex items-center gap-2">
                    <input 
                      type="text" 
                      value={commentInputs[post._id] || ""} 
                      onChange={(e) => setCommentInputs({ ...commentInputs, [post._id]: e.target.value })} 
                      placeholder={t.writeComment || "Write a comment..."} 
                      className="flex-1 text-black bg-gray-50 border rounded-full px-4 py-2 text-sm outline-none" 
                    />
                    <button onClick={() => handleComment(post._id)} className="p-2 text-white bg-blue-600 rounded-full hover:bg-blue-700">
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {posts.length === 0 && !loading && (
            <div className="text-center text-gray-500 py-10 bg-white rounded-lg shadow-sm">
              No posts yet. Be the first to share something!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}