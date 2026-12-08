import React, { useState } from 'react';
import { Header } from '../components/layout/Header';
import { useEcoStore } from '../store/useEcoStore';
import {
  Heart,
  MessageCircle,
  Share2,
  Image,
  Send,
  PlusCircle,
  CheckCircle2,
  Sparkles,
  MapPin,
  X
} from 'lucide-react';
import { CommunityPost } from '../types';

export const CommunityFeedPage: React.FC = () => {
  const { posts, likePost, addComment, createPost, user } = useEcoStore();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newType, setNewType] = useState<CommunityPost['type']>('Recycling Activity');
  const [newLocation, setNewLocation] = useState('Central EcoStation');
  const [commentInputs, setCommentInputs] = useState<{ [key: string]: string }>({});

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent) return;

    createPost({
      title: newTitle,
      content: newContent,
      type: newType,
      location: newLocation,
      image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=800&q=80',
    });

    setNewTitle('');
    setNewContent('');
    setIsCreateModalOpen(false);
  };

  const handleCommentSubmit = (postId: string) => {
    const text = commentInputs[postId];
    if (!text) return;
    addComment(postId, text);
    setCommentInputs({ ...commentInputs, [postId]: '' });
  };

  return (
    <div className="min-h-screen bg-[#F7FAF4] pb-16 selection:bg-emerald-200">
      <Header
        title="Green Community"
        subtitle="Share neighborhood cleanups, recycling streaks, and zero-waste tips"
      />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Create Post Prompt Banner */}
        <div className="bg-white rounded-3xl p-5 border border-sage/80 shadow-eco flex items-center gap-4">
          <img
            src={user.avatar}
            alt={user.name}
            className="w-12 h-12 rounded-full object-cover border-2 border-emerald-500 shadow-sm shrink-0"
          />
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex-1 text-left px-5 py-3 bg-slate-50 hover:bg-slate-100 rounded-2xl text-xs font-semibold text-muted border border-slate-200 transition-colors"
          >
            Share your green action or environmental tip with the community...
          </button>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-3 bg-forest hover:bg-forest-light text-white rounded-2xl text-xs font-bold shadow-eco shrink-0 flex items-center gap-1.5 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Create Post</span>
          </button>
        </div>

        {/* Posts List */}
        <div className="space-y-6">
          {posts.map((post) => (
            <div
              key={post.id}
              className="bg-white rounded-4xl p-6 sm:p-7 border border-sage/80 shadow-eco space-y-4"
            >
              {/* Post Author Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={post.author.avatar}
                    alt={post.author.name}
                    className="w-11 h-11 rounded-full object-cover border-2 border-emerald-500"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-charcoal">{post.author.name}</span>
                      <span className="text-[10px] font-bold text-forest bg-emerald-100 px-2 py-0.5 rounded-full">
                        {post.author.rankTitle}
                      </span>
                    </div>
                    <div className="text-[10px] text-muted flex items-center gap-1.5 mt-0.5">
                      <span>{post.createdAt}</span>
                      {post.location && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-0.5 text-emerald-700">
                            <MapPin className="w-3 h-3" />
                            {post.location}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                  {post.type}
                </span>
              </div>

              {/* Title & Body */}
              <div>
                <h3 className="text-base font-black text-charcoal leading-snug">{post.title}</h3>
                <p className="text-xs text-charcoal-light mt-1.5 leading-relaxed">{post.content}</p>
              </div>

              {/* Optional Post Image */}
              {post.image && (
                <div className="rounded-2xl overflow-hidden max-h-96 border border-slate-100 bg-slate-50">
                  <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
                </div>
              )}

              {/* Action Buttons (Like, Comment, Share) */}
              <div className="flex items-center gap-6 pt-3 border-t border-slate-100 text-xs font-bold text-muted">
                <button
                  onClick={() => likePost(post.id)}
                  className={`flex items-center gap-1.5 transition-colors ${
                    post.isLiked ? 'text-rose-500 font-black' : 'hover:text-rose-500'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-rose-500' : ''}`} />
                  <span>{post.likes} Likes</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4" />
                  <span>{post.comments.length} Comments</span>
                </div>

                <button
                  onClick={() => alert('Post link copied to clipboard!')}
                  className="flex items-center gap-1.5 hover:text-forest transition-colors ml-auto"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share</span>
                </button>
              </div>

              {/* Comments Section */}
              {post.comments.length > 0 && (
                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  {post.comments.map((c) => (
                    <div key={c.id} className="flex items-start gap-2.5 text-xs bg-slate-50 p-2.5 rounded-2xl">
                      <img src={c.avatar} alt={c.author} className="w-6 h-6 rounded-full object-cover mt-0.5" />
                      <div className="flex-1">
                        <span className="font-bold text-charcoal mr-2">{c.author}:</span>
                        <span className="text-muted">{c.content}</span>
                      </div>
                      <span className="text-[10px] text-slate-400">{c.createdAt}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Comment Input */}
              <div className="pt-2 flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Write an encouraging comment..."
                  value={commentInputs[post.id] || ''}
                  onChange={(e) =>
                    setCommentInputs({ ...commentInputs, [post.id]: e.target.value })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCommentSubmit(post.id);
                  }}
                  className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-charcoal focus:outline-none focus:border-forest"
                />
                <button
                  onClick={() => handleCommentSubmit(post.id)}
                  className="p-2 bg-forest hover:bg-forest-light text-white rounded-xl"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* CREATE POST MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
          <div
            onClick={() => setIsCreateModalOpen(false)}
            className="absolute inset-0 bg-charcoal/70 backdrop-blur-sm"
          ></div>
          <div className="relative w-full max-w-lg bg-white rounded-4xl p-6 sm:p-8 shadow-2xl border border-sage z-10 animate-in zoom-in-95">
            <button
              onClick={() => setIsCreateModalOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-charcoal"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-xl font-black text-charcoal mb-4">Share an Eco-Update</h3>

            <form onSubmit={handleCreatePost} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase text-muted block mb-1">
                  Post Category
                </label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as CommunityPost['type'])}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-charcoal"
                >
                  <option value="Recycling Activity">Recycling Activity</option>
                  <option value="Environmental Tip">Environmental Tip</option>
                  <option value="Waste Report">Waste Awareness</option>
                  <option value="Achievement">Personal Achievement</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-muted block mb-1">
                  Headline / Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cleared 10 KG from City Park today!"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-muted block mb-1">
                  Story & Details
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Share details, which Smart Bins you used, or tips for neighbors..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-charcoal"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 bg-gradient-to-r from-forest to-emerald text-white font-black text-xs rounded-xl shadow-eco hover:scale-[1.01] transition-all"
                >
                  Publish Post (+30 XP)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
