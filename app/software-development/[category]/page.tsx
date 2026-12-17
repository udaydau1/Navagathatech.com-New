import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SolutionLandingPage } from "@/components/SolutionLandingPage";
import { getSolutionPage } from "@/lib/solutions";

type Props = { params: Promise<{ category: string }> };

function getCategory(categoryId: string) {
  return getSolutionPage("software-development")?.categories?.find((category) => category.id === categoryId);
}

export function generateStaticParams() {
  return (getSolutionPage("software-development")?.categories ?? []).map(({ id }) => ({ category: id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: id } = await params;
  const category = getCategory(id);
  if (!category) return {};

  const title = `${category.title} Development & Support | Navagatha Tech`;
  const description = `${category.description} Technologies: ${category.technologies.join(", ")}. Support: ${category.support.join("; ")}.`;
  return {
    title,
    description,
    alternates: { canonical: `/software-development/${id}` },
    openGraph: { title, description, url: `https://www.navagathatech.com/software-development/${id}` },
  };
}

export default async function DevelopmentCategoryPage({ params }: Props) {
  const { category: id } = await params;
  if (!getCategory(id)) notFound();
  return <SolutionLandingPage slug="software-development" categoryId={id} />;
}
