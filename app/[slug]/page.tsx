import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SolutionLandingPage, getSolutionMetadata } from "@/components/SolutionLandingPage";
import { getSolutionPage, solutionPages } from "@/lib/solutions";

export function generateStaticParams() {
  return solutionPages.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (!getSolutionPage(slug)) return {};
  return getSolutionMetadata(slug);
}

export default async function SolutionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!getSolutionPage(slug)) notFound();
  return <SolutionLandingPage slug={slug} />;
}
