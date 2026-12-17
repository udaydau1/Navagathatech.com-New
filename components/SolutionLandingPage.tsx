import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getSolutionPage } from "@/lib/solutions";

export function getSolutionMetadata(slug: string): Metadata {
  const page = getSolutionPage(slug);
  if (!page) return {};
  const priorityPages = ["software-development", "it-subcontracting", "technology-partnerships", "hire-dedicated-developers", "as400-ibmi-expertise"];
  const metadataOverrides: Record<string, { title: string; description: string }> = {
    "it-subcontracting": {
      title: "IT Subcontracting",
      description: "IT subcontracting and white-label software delivery for consultancies and technology companies that need confidential, project-based engineering support.",
    },
    "technology-partnerships": {
      title: "Technology Partnerships",
      description: "Technology partnerships for software delivery, white-label development and specialist engineering capacity with IT consultancies and technology providers.",
    },
    "as400-ibmi-expertise": {
      title: "Legacy AS400 / IBM i Expertise",
      description: "AS400 / IBM i development, support and migration using RPG, COBOL and DB2, with modernization planned around production continuity.",
    },
    "hire-dedicated-developers": {
      title: "Hire Consultants & Developers",
      description: "Find software developers, procurement and supply chain consultants, AS400 / IBM i specialists, QA/testing engineers and cloud professionals for your project.",
    },
  };
  const pageMetadata = metadataOverrides[slug];
  const title = pageMetadata?.title ?? page.title;
  const description = pageMetadata?.description ?? page.description;
  return {
    title,
    description,
    alternates: { canonical: `/${page.slug}` },
    openGraph: { title: `${title} | Navagatha Tech`, description, url: `https://www.navagathatech.com/${page.slug}` },
    ...(priorityPages.includes(slug) ? {} : { robots: { index: false, follow: true } }),
  };
}

export function SolutionLandingPage({ slug, categoryId }: { slug: string; categoryId?: string }) {
  const page = getSolutionPage(slug);
  if (!page) return null;
  const selectedCategory = page.categories?.find((category) => category.id === categoryId);
  if (categoryId && !selectedCategory) return null;

  if (selectedCategory) {
    return (
      <div className="min-h-screen bg-white text-foreground">
        <Header />
        <main className="pt-24">
          <section className="bg-background-alt border-b border-gray-100 pt-6 pb-4 md:pt-8 md:pb-5">
            <div className="container mx-auto px-6 max-w-6xl">
              <nav aria-label="Breadcrumb" className="text-sm text-foreground-muted mb-4">
                <Link href="/" className="hover:text-primary">Home</Link><span className="mx-2">/</span>
                <Link href="/software-development" className="hover:text-primary">Development</Link><span className="mx-2">/</span>
                <span>{selectedCategory.title}</span>
              </nav>
              <p className="text-secondary-ink font-bold uppercase tracking-[0.18em] mb-3">Development category</p>
              <h1 className="text-4xl md:text-5xl font-extrabold text-primary leading-tight mb-4">{selectedCategory.title}</h1>
              <p className="text-lg md:text-xl text-foreground-muted leading-relaxed max-w-3xl">{selectedCategory.description}</p>
            </div>
          </section>
          <section className="pt-3 pb-8 md:pt-4 md:pb-12">
            <div className="container mx-auto px-6 max-w-6xl">
              <div className="max-w-4xl rounded-2xl border border-gray-200 bg-white p-5 md:p-8">
                <h2 className="text-xl md:text-2xl font-bold text-primary mb-3">How we help</h2>
                <p className="text-foreground-muted leading-relaxed mb-8">{selectedCategory.overview}</p>
                <h2 className="text-xl md:text-2xl font-bold text-primary mb-3">Technologies and areas</h2>
                <ul className="flex flex-wrap gap-2 mb-8">
                  {selectedCategory.technologies.map((technology) => <li key={technology} className="rounded-full bg-background-alt border border-gray-100 px-3 py-1.5 text-sm text-foreground-muted">{technology}</li>)}
                </ul>
                <h2 className="text-xl md:text-2xl font-bold text-primary mb-3">Support services</h2>
                <ul className="space-y-3 mb-8">
                  {selectedCategory.support.map((service) => <li key={service} className="flex gap-3 text-foreground-muted leading-relaxed"><CheckCircle2 size={19} className="text-secondary shrink-0 mt-0.5" />{service}</li>)}
                </ul>
                <Link href={`/contact?subject=${encodeURIComponent(selectedCategory.title)}`} className="inline-flex items-center gap-2 rounded-full bg-white text-primary border border-gray-200 font-semibold px-5 py-3 text-sm hover:border-secondary">Discuss {selectedCategory.title}<ArrowRight size={18} /></Link>
              </div>
              <Link href="/software-development" className="inline-flex items-center gap-2 mt-6 text-sm font-semibold text-primary hover:text-secondary"><ArrowRight size={16} className="rotate-180" />Back to Development overview</Link>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-foreground">
      <Header />
      <main className="pt-24">
        <section className="bg-background-alt border-b border-gray-100 py-6 pb-2 md:py-8 md:pb-3">
          <div className="container mx-auto px-6 max-w-6xl">
            <nav aria-label="Breadcrumb" className="text-sm text-foreground-muted mb-3"><Link href="/" className="hover:text-primary">Home</Link><span className="mx-2">/</span><span>{page.title}</span></nav>
            <div className="max-w-4xl">
              <p className="text-secondary-ink font-bold uppercase tracking-[0.18em] mb-3">{page.eyebrow}</p>
              <h1 className="text-4xl md:text-5xl font-extrabold text-primary leading-tight mb-4">{page.title}</h1>
              <p className="text-lg md:text-xl text-foreground-muted leading-relaxed mb-6">{page.description}</p>
              <div className="flex flex-wrap gap-3">
                <Link href={`/contact?subject=${encodeURIComponent(page.title)}`} className="inline-flex items-center gap-2 rounded-full bg-white text-primary border border-gray-200 font-semibold px-5 py-3 text-sm hover:border-secondary">{page.cta}<ArrowRight size={18} /></Link>
                <Link href="/services" className="inline-flex items-center justify-center gap-2 rounded-full bg-white text-primary border border-gray-200 font-semibold px-5 py-3 text-sm hover:border-secondary">Explore services</Link>
              </div>
            </div>
          </div>
        </section>
        <section className="py-5 md:py-6 pb-2 md:pb-3">
          <div className="container mx-auto px-6 max-w-6xl grid lg:grid-cols-5 gap-6 md:gap-8">
            <div className="lg:col-span-3">
              <p className="text-secondary-ink font-bold uppercase tracking-widest mb-2">How we can help</p>
              <h2 className="text-3xl md:text-4xl text-primary font-bold mb-4">Delivery that fits your goals and team</h2>
              <p className="text-base md:text-lg text-foreground-muted leading-relaxed">{page.intro}</p>
              {page.categories ? (
                <div className="mt-5 rounded-2xl bg-background-alt p-5 md:p-6">
                  <h3 className="text-lg md:text-xl font-bold text-primary mb-2">Choose a development category</h3>
                  <p className="text-sm text-foreground-muted">Open the Development menu and select SAP, Legacy, Front end, Backend, Database, QA/Testing, or Procurement to view that category&apos;s details and support services.</p>
                </div>
              ) : (
                <div className="mt-5 rounded-2xl bg-background-alt p-5 md:p-6">
                  <h3 className="text-lg md:text-xl font-bold text-primary mb-4">Capabilities and engagement options</h3>
                  <ul className="grid sm:grid-cols-2 gap-3">
                    {page.offerings.map((item) => <li key={item} className="flex gap-3 text-foreground-muted leading-relaxed"><CheckCircle2 size={20} className="text-secondary shrink-0 mt-0.5" />{item}</li>)}
                  </ul>
                </div>
              )}
            </div>
            <aside className="lg:col-span-2 rounded-2xl bg-background-alt text-primary border border-gray-200 p-5 md:p-6 h-fit">
              <p className="text-secondary-ink font-bold uppercase tracking-widest mb-2">Working with Navagatha Tech</p>
              <h3 className="text-xl md:text-2xl font-bold text-primary mb-4">A practical partner for technology delivery</h3>
              <ul className="space-y-3 mb-5">{page.benefits.map((item) => <li key={item} className="flex gap-3 text-foreground-muted leading-relaxed"><CheckCircle2 size={19} className="text-secondary shrink-0 mt-0.5" />{item}</li>)}</ul>
              <Link href={`/contact?subject=${encodeURIComponent(page.title)}`} className="inline-flex items-center gap-2 bg-white text-primary border border-gray-200 font-bold rounded-full px-5 py-2.5 hover:border-secondary">Talk with our team <ArrowRight size={17} /></Link>
            </aside>
          </div>
        </section>
        <section className="pt-0 pb-3 md:pb-4">
          <div className="container mx-auto px-6 max-w-6xl"><div className="rounded-2xl border border-gray-100 p-5 md:px-6 md:py-5 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div><h2 className="text-2xl md:text-3xl font-bold text-primary mb-2">Let&apos;s discuss your next engagement</h2><p className="text-foreground-muted">Tell us what you are building, modernizing or looking to deliver.</p></div>
            <Link href={`/contact?subject=${encodeURIComponent(page.title)}`} className="shrink-0 inline-flex items-center gap-2 bg-white text-primary border border-gray-200 font-semibold rounded-full px-5 py-3 text-sm hover:border-secondary">{page.cta}<ArrowRight size={18} /></Link>
          </div></div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
