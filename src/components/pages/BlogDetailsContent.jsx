import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BLOG_POSTS, getBlogBySlug } from "./blogsData";

export default function BlogDetailsContent({ slug }) {
  const post = getBlogBySlug(slug) || BLOG_POSTS[0];

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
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
      </div>
    </article>
  );
}
