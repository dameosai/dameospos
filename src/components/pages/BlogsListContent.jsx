import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BLOG_POSTS } from "./blogsData";

export default function BlogsListContent() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3">
        <span className="inline-block px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-semibold uppercase tracking-wider">
          Blogs &amp; Insights
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">
          Latest from DameosPOS
        </h1>
        <p className="text-base text-gray-600 max-w-2xl leading-relaxed">
          Practical guides on restaurant operations, kitchen efficiency, and retail analytics.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {BLOG_POSTS.map((post) => (
          <Link
            key={post.slug}
            href={`/pages/${post.slug}`}
            className="group bg-white rounded-3xl border border-gray-200/80 p-6 shadow-xs hover:border-orange-300 transition-all flex flex-col justify-between gap-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-700 font-semibold">
                  {post.category}
                </span>
                <span>{post.readTime}</span>
              </div>
              <h2 className="text-lg font-bold text-gray-900 group-hover:text-orange-600 transition-colors leading-snug">
                {post.title}
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">{post.excerpt}</p>
            </div>

            <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-gray-700 group-hover:text-orange-600">
              <span>{post.date}</span>
              <span className="inline-flex items-center gap-1">
                Read more <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
