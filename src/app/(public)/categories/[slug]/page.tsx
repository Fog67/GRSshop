import { redirect } from "next/navigation";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  redirect(`/catalog?category=${encodeURIComponent((await params).slug)}`);
}
