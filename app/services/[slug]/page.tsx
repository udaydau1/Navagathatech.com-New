import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getServiceBySlug, getServices } from "@/lib/services";
import { getServiceSchema, getFAQPageSchema, serializeJsonLd } from "@/lib/schema";

type Props = {
    params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const service = getServiceBySlug(slug);

    if (!service) {
        return {
            title: "Service Not Found",
            robots: { index: false, follow: false },
        };
    }

    return {
        title: service.title,
        description: service.metaDescription,
        keywords: service.primaryKeywords,
        alternates: {
            canonical: `/services/${service.slug}`,
        },
        openGraph: {
            title: `${service.shortTitle} | Navagatha Tech`,
            description: service.metaDescription,
            url: `https://www.navagathatech.com/services/${service.slug}`,
            type: "article",
        },
    };
}

export async function generateStaticParams() {
    return getServices().map((service) => ({ slug: service.slug }));
}

export default async function ServiceDetailPage({ params }: Props) {
    const { slug } = await params;
    const service = getServiceBySlug(slug);
    const compactLayout = ["implementation", "enhancement", "support"].includes(slug);

    if (!service) {
        notFound();
    }

    const serviceSchema = getServiceSchema({
        name: service.title,
        description: service.metaDescription,
        category: "IT Services",
    });

    const faqSchema = compactLayout ? null : getFAQPageSchema(service.faqs);

    return (
        <div className="min-h-screen bg-background font-sans">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: serializeJsonLd(serviceSchema) }}
            />
            {faqSchema && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
                />
            )}

            <Header />

            <main className={compactLayout ? "pt-24 pb-8 md:pt-24" : "pt-28 pb-10 md:pt-32"}>
                <div className="container mx-auto px-6 max-w-5xl">
                    <div className={compactLayout ? "mb-4" : "mb-6"}>
                        <Breadcrumbs
                            items={[
                                { name: "Services", url: "https://www.navagathatech.com/services" },
                                { name: service.shortTitle, url: `https://www.navagathatech.com/services/${service.slug}` },
                            ]}
                        />
                    </div>

                    <section className={compactLayout ? "mb-5" : "mb-8"}>
                        <span className="inline-block py-1 px-4 rounded-full bg-white text-primary border border-gray-200 text-xs font-bold uppercase tracking-widest mb-4">
                            {service.shortTitle}
                        </span>
                        <h1 className="text-4xl md:text-5xl font-extrabold text-primary mb-4 leading-tight">{service.hero}</h1>
                        <p className="text-base md:text-lg text-foreground-muted leading-relaxed">{service.summary}</p>
                    </section>

                    <section className={compactLayout ? "grid md:grid-cols-2 gap-4 md:gap-5 mb-5" : "grid md:grid-cols-2 gap-5 md:gap-6 mb-8"}>
                        <div className="bg-white rounded-2xl border border-gray-100 p-5 md:p-6">
                            <h2 className="text-xl md:text-2xl font-bold text-primary mb-4">Business Outcomes</h2>
                            <ul className="space-y-3">
                                {service.outcomes.map((item) => (
                                    <li key={item} className="flex gap-3 text-foreground-muted">
                                        <CheckCircle2 size={20} className="text-secondary shrink-0 mt-0.5" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="bg-white rounded-2xl border border-gray-100 p-5 md:p-6">
                            <h2 className="text-xl md:text-2xl font-bold text-primary mb-4">What We Deliver</h2>
                            <ul className="space-y-3">
                                {service.offerings.map((item) => (
                                    <li key={item} className="flex gap-3 text-foreground-muted">
                                        <CheckCircle2 size={20} className="text-secondary shrink-0 mt-0.5" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>

                    <section className={compactLayout ? "bg-background-alt text-primary border border-gray-200 rounded-2xl p-5 md:p-6 mb-5" : "bg-background-alt text-primary border border-gray-200 rounded-2xl p-5 md:p-6 mb-8"}>
                        <h2 className="text-xl md:text-2xl font-bold text-primary mb-3">Industries We Support</h2>
                        <p className="text-foreground-muted mb-4">
                            Our delivery model is tuned for high-compliance, high-scale business environments.
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {service.industries.map((industry) => (
                                <span
                                    key={industry}
                                    className="text-xs font-bold uppercase tracking-widest px-3 py-2 rounded-full bg-white border border-gray-200 text-primary"
                                >
                                    {industry}
                                </span>
                            ))}
                        </div>
                    </section>

                    {!compactLayout && <section className="bg-white rounded-2xl border border-gray-100 p-5 md:p-6 mb-8">
                        <h2 className="text-xl md:text-2xl font-bold text-primary mb-4">Frequently Asked Questions</h2>
                        <div className="space-y-4">
                            {service.faqs.map((faq) => (
                                <article key={faq.question}>
                                    <h3 className="text-lg font-bold text-primary mb-2">{faq.question}</h3>
                                    <p className="text-foreground-muted leading-relaxed">{faq.answer}</p>
                                </article>
                            ))}
                        </div>
                    </section>}

                    <section className="flex flex-wrap gap-3">
                        <Link
                            href="/contact"
                            className="px-5 py-3 bg-white text-primary border border-gray-200 font-bold rounded-full hover:border-secondary transition-all"
                        >
                            Talk to an Expert
                        </Link>
                        <Link
                            href="/case-studies"
                            className="px-8 py-4 bg-white text-primary border border-primary/20 font-bold rounded-full hover:border-primary transition-all inline-flex items-center gap-2"
                        >
                            View Related Case Studies <ArrowRight size={18} />
                        </Link>
                    </section>
                </div>
            </main>

            <Footer />
        </div>
    );
}
