import { redirect } from "next/navigation";

export default async function BrandPage({ params }: { params: Promise<{ slug: string }> }) {
  redirect(`/catalog?brand=${encodeURIComponent((await params).slug)}`);
}
