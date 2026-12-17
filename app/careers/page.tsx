import type { Metadata } from "next";
import { getJobPostingSchema, serializeJsonLd } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Careers",
    description: "Join Navagatha Tech and build the future of enterprise technology. Explore exciting career opportunities in IT services, software development, AI, cloud computing and digital transformation.",
    keywords: [
        "Navagatha Tech Careers",
        "IT Jobs India",
        "Software Developer Jobs Mumbai",
        "Technology Careers",
        "Enterprise IT Jobs",
        "Digital Transformation Jobs",
        "SAP Jobs India",
        "DevOps Engineer Jobs"
    ],
    openGraph: {
        title: "Careers at Navagatha Tech | Join Our Team",
        description: "Build the future of enterprise technology with Navagatha Tech. Explore our open positions.",
        url: "https://www.navagathatech.com/careers",
    },
    alternates: {
        canonical: "/careers",
    },
};

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Briefcase, MapPin, Clock, ArrowRight, Star, Heart, Zap, Globe } from "lucide-react";
import Link from "next/link";
import { getJobs } from "@/lib/jobs";
import { ClientMotionWrapper } from "@/components/ClientMotionWrapper";
import { Breadcrumbs } from "@/components/Breadcrumbs";

const fadeIn = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
};

const values = [
    { icon: Star, title: "Innovation First", desc: "We push the boundaries of what's possible with modern tech." },
    { icon: Heart, title: "People Centric", desc: "Our lean structure ensures direct mentorship and growth." },
    { icon: Zap, title: "Agile Growth", desc: "Rapidly evolve your skills across a diverse tech spectrum." },
    { icon: Globe, title: "Global Impact", desc: "Work on strategic projects that transform major businesses." },
];

export default async function CareersPage() {
    let jobs = [];
    try {
        jobs = await getJobs();
    } catch (error) {
        console.error("Error loading jobs:", error);
        return (
            <div className="min-h-screen bg-background font-sans">
                <Header />
                <section className="pt-40 text-center px-6">
                    <h1 className="text-3xl font-bold text-primary mb-4">Service Temporarily Unavailable</h1>
                    <p className="text-foreground-muted">We&apos;re experiencing some technical difficulties. Please try again later.</p>
                </section>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background font-sans">
            <Header />

            <section className="pt-28 md:pt-32 pb-8 md:pb-10 bg-background-alt text-primary relative overflow-hidden">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent skew-x-12 translate-x-1/2" />
                <div className="container mx-auto px-6 relative z-10">
                    {/* Breadcrumbs */}
                    <div className="mb-5">
                        <Breadcrumbs
                            items={[
                                { name: "Careers", url: "https://www.navagathatech.com/careers" }
                            ]}
                            className="text-primary/80"
                        />
                    </div>

                    <div className="text-center max-w-4xl mx-auto">
                        <ClientMotionWrapper {...fadeIn}>
                            <span className="inline-block py-1 px-4 rounded-full bg-white border border-gray-200 text-primary text-xs font-bold uppercase tracking-widest mb-4">
                                Join Navagatha Tech
                            </span>
                            <h1 className="text-4xl md:text-6xl font-extrabold text-primary mb-5 leading-tight">
                                Build the Future of <br />
                                <span className="text-primary">Enterprise Technology</span>
                            </h1>
                            <p className="text-lg md:text-xl text-foreground-muted mb-7 max-w-2xl mx-auto leading-relaxed">
                                We&apos;re looking for passionate innovators, legacy experts and bold thinkers to help us deliver thoughtful technology work.
                            </p>
                        </ClientMotionWrapper>
                    </div>
                </div>
            </section>

            {/* Values Section */}
            <section className="pt-8 md:pt-10 pb-14 md:pb-16 bg-white">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-9">
                        <h2 className="text-3xl font-bold text-primary mb-4">Why Navagatha Tech?</h2>
                        <p className="text-foreground-muted max-w-2xl mx-auto">
                            We offer a unique environment where legacy reliability meets startup-speed innovation.
                        </p>
                    </div>
                    <div className="grid md:grid-cols-4 gap-5 md:gap-6">
                        {values.map((value, idx) => (
                            <ClientMotionWrapper
                                key={idx}
                                {...fadeIn}
                                transition={{ delay: idx * 0.1 }}
                                className="p-6 rounded-2xl bg-background border border-border hover:border-secondary transition-all group"
                            >
                                <div className="w-12 h-12 bg-primary/5 text-primary rounded-xl flex items-center justify-center mb-4 group-hover:bg-secondary group-hover:text-primary transition-colors">
                                    <value.icon size={24} />
                                </div>
                                <h3 className="font-bold text-lg mb-3">{value.title}</h3>
                                <p className="text-sm text-foreground-muted leading-relaxed">{value.desc}</p>
                            </ClientMotionWrapper>
                        ))}
                    </div>
                </div>
            </section>

            {/* Jobs Section */}
            <section className="py-14 md:py-16 bg-background-alt">
                <div className="container mx-auto px-6">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-9 md:mb-10 gap-4">
                        <div>
                            <h2 className="text-3xl font-bold text-primary mb-2">Open Opportunities</h2>
                            <p className="text-foreground-muted">Explore our current vacancies across technologies.</p>
                        </div>
                        <div className="text-sm font-semibold text-primary px-4 py-2 bg-white rounded-full border border-border">
                            {jobs.length} Positions Available
                        </div>
                    </div>

                    <div className="space-y-4">
                        {jobs.map((job) => {
                            // Generate JobPosting schema for each job
                            const jobSchema = getJobPostingSchema({
                                id: job.id,
                                title: job.title,
                                description: job.description,
                                department: job.department,
                                type: job.type,
                                location: job.location,
                                slug: job.slug,
                                datePosted: new Date().toISOString()
                            });

                            return (
                                <ClientMotionWrapper
                                    key={job.id}
                                    {...fadeIn}
                                    className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-border hover:shadow-xl hover:border-secondary/30 transition-all group"
                                >
                                    {/* JobPosting Schema for this job */}
                                    <script
                                        type="application/ld+json"
                                        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jobSchema) }}
                                    />
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex flex-wrap gap-2 mb-3">
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37] px-2 py-1 bg-[#D4AF37]/5 rounded">
                                                    {job.department}
                                                </span>
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-primary/60 px-2 py-1 bg-gray-100 rounded">
                                                    {job.type}
                                                </span>
                                            </div>
                                            <h3 className="text-2xl font-bold text-primary mb-2 group-hover:text-secondary transition-colors">
                                                {job.title}
                                            </h3>
                                            <p className="text-foreground-muted text-sm leading-relaxed max-w-2xl mb-3">
                                                {job.description}
                                            </p>
                                            <div className="flex items-center gap-4 text-xs font-medium text-foreground-muted">
                                                <div className="flex items-center gap-1.5 capitalize">
                                                    <MapPin size={14} className="text-secondary" />
                                                    {job.location}
                                                </div>
                                                <div className="flex items-center gap-1.5 capitalize">
                                                    <Clock size={14} className="text-secondary" />
                                                    Posted recently
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex-shrink-0">
                                            <Link
                                                href={`/careers/${job.slug}`}
                                                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-bold rounded-full group-hover:bg-secondary group-hover:text-primary transition-all"
                                            >
                                                View Details <ArrowRight size={18} />
                                            </Link>
                                        </div>
                                    </div>
                                </ClientMotionWrapper>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* General Application */}
            <section className="py-14 md:py-16 bg-white text-center">
                <div className="container mx-auto px-6 max-w-3xl">
                    <ClientMotionWrapper {...fadeIn}>
                        <div className="w-16 h-16 bg-secondary/20 text-secondary rounded-full flex items-center justify-center mx-auto mb-5">
                            <Briefcase size={30} />
                        </div>
                        <h2 className="text-3xl font-bold text-primary mb-4">Don&apos;t see a fit?</h2>
                        <p className="text-lg text-foreground-muted mb-7 leading-relaxed">
                            We&apos;re always growing! Send your resume to <span className="text-primary font-bold">hr@navagathatech.com</span> and we&apos;ll keep you in mind for future opportunities.
                        </p>
                        <Link
                            href="/careers/apply"
                            className="px-8 py-4 bg-primary text-white font-bold rounded-full hover:bg-primary/90 transition-all shadow-xl shadow-primary/20"
                        >
                            Apply for General Vacancy
                        </Link>
                    </ClientMotionWrapper>
                </div>
            </section>

            <Footer />
        </div>
    );
}
