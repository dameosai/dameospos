import BlogDetailsContent from "@/components/pages/BlogDetailsContent";

export const metadata = {
  title: "Blog Details — DameosPOS",
  description: "Read the full article on DameosPOS.",
};

export default async function BlogDetailsPage({ searchParams }) {
  const params = await searchParams;
  return <BlogDetailsContent slug={params?.slug} />;
}
