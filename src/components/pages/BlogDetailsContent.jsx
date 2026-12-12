"use client";
import { submit } from "../client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, Share2 } from "lucide-react";
import { Icon } from "@iconify/react";
import { BLOG_POSTS, getBlogBySlug } from "./blogsData";

export default function BlogDetailsContent({ slug }) {
  const post = getBlogBySlug(slug) || BLOG_POSTS[0];
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedSocial, setCopiedSocial] = useState(false);

  const [authorName, setAuthorName] = useState("");
  const [postTitle, setPostTitle] = useState("");
  const [postBody, setPostBody] = useState("");
  const [submittedPosts, setSubmittedPosts] = useState([]);

  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://dameospos.vercel.app/pages/${post.slug}`;

  const socialSnippet = `${post.title}\n\n${post.excerpt}\n\nRead more: ${shareUrl}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (_) {}
  };

  const handleCopySocial = async () => {
    try {
      await navigator.clipboard.writeText(socialSnippet);
      setCopiedSocial(true);
      setTimeout(() => setCopiedSocial(false), 2000);
    } catch (_) {}
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!authorName.trim() || !postBody.trim()) return;
    if (
      !(await submit("post", {
        authorName,
        postTitle,
        postBody,
        article: location.pathname,
      }))
    )
      return;
    setSubmittedPosts((prev) => [
      {
        id: Date.now(),
        author: authorName.trim(),
        title: postTitle.trim() || `Re: ${post.title}`,
        body: postBody.trim(),
        date: "Just now",
      },
      ...prev,
    ]);
    setAuthorName("");
    setPostTitle("");
    setPostBody("");
  };

  return (
    <article className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <Link
        href="/pages/blogs"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-orange-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to all blogs
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
          <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 font-semibold">
            {post.category}
          </span>
          <span>{post.date}</span>
          <span>&bull;</span>
          <span>{post.readTime}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900 leading-tight">
          {post.title}
        </h1>
        <p className="text-sm font-medium text-gray-500">By {post.author}</p>
      </header>

      <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 sm:p-10 space-y-5 text-base text-gray-700 leading-relaxed">
        {post.content.map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}

        {/* Share & Copy to Social Media Bar */}
        <div className="pt-6 mt-6 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-700">
            <Share2 className="w-4 h-4 text-orange-500" />
            <span>Share or copy for social media</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-200 bg-gray-50 hover:border-orange-300 text-xs font-semibold text-gray-700 transition-colors"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopySocial}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-900 hover:bg-gray-800 text-xs font-semibold text-white transition-colors"
            >
              {copiedSocial ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Post Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Social Post</span>
                </>
              )}
            </button>

            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Share on X"
              className="w-8 h-8 rounded-full bg-gray-100 hover:bg-black hover:text-white text-gray-700 flex items-center justify-center transition-colors"
            >
              <Icon icon="simple-icons:x" className="w-3.5 h-3.5" />
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Share on LinkedIn"
              className="w-8 h-8 rounded-full bg-gray-100 hover:bg-[#0A66C2] hover:text-white text-gray-700 flex items-center justify-center transition-colors"
            >
              <Icon icon="simple-icons:linkedin" className="w-3.5 h-3.5" />
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Share on Facebook"
              className="w-8 h-8 rounded-full bg-gray-100 hover:bg-[#1877F2] hover:text-white text-gray-700 flex items-center justify-center transition-colors"
            >
              <Icon icon="simple-icons:facebook" className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Write a Post / Response Card Below Blog Details */}
      <section className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-gray-900">
            Write a Post or Comment
          </h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Share your thoughts or publish a follow-up note on this article.
          </p>
        </div>

        <form onSubmit={handlePostSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Your name"
              aria-label="Your name"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500"
            />
            <input
              type="text"
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              placeholder="Post title (optional)"
              aria-label="Post title"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500"
            />
          </div>
          <textarea
            rows={4}
            required
            value={postBody}
            onChange={(e) => setPostBody(e.target.value)}
            placeholder="Write your post or comment here..."
            aria-label="Post content"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500"
          />
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold transition-colors"
          >
            Publish Post
          </button>
        </form>

        {submittedPosts.length > 0 && (
          <div className="pt-4 border-t border-gray-100 space-y-4">
            {submittedPosts.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-gray-50 border border-gray-200/70 p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span className="font-semibold text-gray-800">
                    {item.author}
                  </span>
                  <span>{item.date}</span>
                </div>
                <h3 className="text-sm font-bold text-gray-900">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </article>
  );
}
