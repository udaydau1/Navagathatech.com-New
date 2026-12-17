import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getSolutionPage } from "@/lib/solutions";

export function getSolutionMetadata(slug: string): Metadata {
  const page = getSolutionPage(slug);
  if (!page) return {};
  const priorityPages = ["software-development", "it-subcontracting", "hire-dedicated-developers", "as400-ibmi-expertise"];
  return {
    title: slug === "as400-ibmi-expertise" ? "AS400 / IBM i Development & Modernization" : page.title,
    description: page.description,
    alternates: { canonical: `/${page.slug}` },
    openGraph: { title: `${page.title} | Navagatha Tech`, description: page.description, url: `https://www.navagathatech.com/${page.slug}` },
    ...(priorityPages.includes(slug) ? {} : { robots: { index: false, follow: true } }),
  };
}

export function SolutionLandingPage({ slug }: { slug: string }) {
  const page = getSolutionPage(slug);
  if (!page) return null;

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
              <div className="mt-5 rounded-2xl bg-background-alt p-5 md:p-6">
                <h3 className="text-lg md:text-xl font-bold text-primary mb-4">Capabilities and engagement options</h3>
                <ul className="grid sm:grid-cols-2 gap-3">
                  {page.offerings.map((item) => <li key={item} className="flex gap-3 text-foreground-muted leading-relaxed"><CheckCircle2 size={20} className="text-secondary shrink-0 mt-0.5" />{item}</li>)}
                </ul>
              </div>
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
