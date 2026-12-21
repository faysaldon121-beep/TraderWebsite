import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ComparePage from "@/components/marketing/compare-page";
import { COMPETITORS, competitor } from "@/lib/competitors";

/** All five pages are static: the data is in the repo, nothing is fetched. */
export function generateStaticParams() {
  return COMPETITORS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const vendor = competitor(slug);
  if (!vendor) return {};
  const title = `${vendor.name} vs EasyQR — free alternative compared (${vendor.checked})`;
  const description = `${vendor.name} free tier, entry price and what happens to a printed code when you cancel — compared with EasyQR, which is free and has nothing to switch off.`;
  return {
    title,
    description,
    alternates: { canonical: `/compare/${vendor.slug}` },
    openGraph: { title, description, url: `/compare/${vendor.slug}` },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const vendor = competitor(slug);
  if (!vendor) notFound();
  return <ComparePage vendor={vendor} />;
}
