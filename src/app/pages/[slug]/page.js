import BlogDetailsContent from "@/components/pages/BlogDetailsContent";
import { getBlogBySlug } from "@/components/pages/blogsData";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);
  return {
    title: post ? `${post.title} — DameosPOS` : "Blog Details — DameosPOS",
    description: post?.excerpt || "Read the full article on DameosPOS.",
  };
}

export default async function BlogSlugPage({ params }) {
  const { slug } = await params;
  return <BlogDetailsContent slug={slug} />;
}
