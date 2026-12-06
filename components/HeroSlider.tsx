"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

export function HeroSlider() {
    const [activeSlide, setActiveSlide] = useState(0);

    useEffect(() => {
        const timer = window.setInterval(() => {
            setActiveSlide((current) => (current + 1) % 3);
        }, 3000);

        return () => window.clearInterval(timer);
    }, []);

    return (
        <section className="relative isolate min-h-[520px] overflow-hidden bg-primary pt-24 pb-8 md:min-h-[620px] md:pt-32 md:pb-10">
            <video
                className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-hidden="true"
                tabIndex={-1}
            >
                <source src="/videos/navagatha-manufacturing-loop.mp4" type="video/mp4" />
            </video>

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeSlide}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.2 }}
                    className={`absolute inset-0 ${activeSlide === 0 ? "bg-white/55" : activeSlide === 1 ? "bg-[#EEF3FA]/75" : "bg-[#F3F6FB]/75"}`}
                />
            </AnimatePresence>

            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-white/85 via-white/65 to-white/45" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-white/55 via-transparent to-white/35" />

            <div className="container relative z-10 mx-auto px-6">
                <AnimatePresence mode="wait">
                    {activeSlide === 0 ? (
                        <motion.div
                            key="partnership"
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -18 }}
                            transition={{ duration: 0.8 }}
                            className="max-w-5xl"
                        >
                            <p className="mb-7 inline-block rounded-full border border-primary/15 bg-white/75 px-4 py-2 text-xs font-bold uppercase tracking-widest text-primary backdrop-blur-sm">
                                Software development &middot; IT consulting &middot; Delivery partnerships
                            </p>
                            <h1 className="mb-7 text-4xl font-extrabold leading-[1.08] tracking-tight text-primary sm:text-5xl md:text-7xl">
                                Software delivery for <span className="bg-gradient-to-r from-primary via-primary to-secondary-ink bg-clip-text text-transparent">businesses and technology partners.</span>
                            </h1>
                            <p className="mb-9 max-w-3xl text-lg leading-relaxed text-gray-700 md:text-xl">
                                Navagatha Tech works with businesses, IT consultancies and software companies on custom development, application modernization and flexible engineering support. Start with a defined project or discuss capacity for your next delivery commitment.
                            </p>
                            <div className="flex flex-col gap-4 sm:flex-row">
                                <Link href="/contact?subject=Software%20project%20enquiry" className="flex items-center justify-center gap-2 rounded-full border border-primary/25 bg-white/75 px-7 py-4 font-bold text-primary backdrop-blur-sm transition-all hover:bg-white">
                                    Discuss a project <ArrowRight size={19} />
                                </Link>
                                <Link href="/it-subcontracting" className="flex items-center justify-center gap-2 rounded-full border border-primary/25 bg-white/60 px-7 py-4 font-bold text-primary backdrop-blur-sm transition-all hover:bg-white/85">
                                    Explore a delivery partnership <ArrowRight size={19} />
                                </Link>
                            </div>
                            <p className="mt-5 text-sm text-gray-700">Working with businesses and technology partners internationally</p>
                        </motion.div>
                    ) : activeSlide === 1 ? (
                        <motion.div
                            key="leadership"
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -18 }}
                            transition={{ duration: 0.8 }}
                            className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_420px]"
                        >
                            <div className="max-w-4xl">
                                <p className="mb-5 text-sm font-bold uppercase tracking-[0.2em] text-secondary-ink">Leadership</p>
                                <h1 className="mb-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-primary sm:text-5xl md:text-7xl">
                                    Build with clear <span className="text-secondary-ink">direction and accountability.</span>
                                </h1>
                                <p className="max-w-2xl text-lg leading-relaxed text-gray-700 md:text-xl">
                                    Navagatha Tech Pvt. Ltd. is based in Mumbai, India. We work with businesses and technology companies on software development, application modernization and engineering delivery support.
                                    <br /><br />
                                    We discuss each request against the experience, skills and availability relevant to the work. Where there is a fit, we agree the scope, responsibilities, communication and commercial terms before delivery begins.
                                </p>
                                <Link href="/contact" className="mt-8 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-white/75 px-7 py-4 font-bold text-primary backdrop-blur-sm transition-all hover:bg-white">
                                    Talk with our team <ArrowRight size={19} />
                                </Link>
                            </div>

                            <article className="hidden overflow-hidden rounded-3xl border border-gray-200 bg-background-alt shadow-sm md:block">
                                <Image
                                    src="/images/kaushlendra-singh.png"
                                    alt="Kaushlendra Singh, Chief Executive Officer of Navagatha Tech"
                                    width={758}
                                    height={504}
                                    className="h-72 w-full object-cover object-top"
                                />
                                <div className="p-7">
                                    <p className="text-xs font-bold uppercase tracking-[.18em] text-secondary-ink">Leadership</p>
                                    <h2 className="mt-2 text-2xl font-bold text-primary">Kaushlendra Singh</h2>
                                    <p className="mt-1 text-foreground-muted">Chief Executive Officer, Navagatha Tech</p>
                                    <a
                                        href="https://www.linkedin.com/in/kaushlendra-singh-715688110/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white px-5 py-3 font-semibold text-primary transition hover:border-primary/40 hover:bg-white"
                                    >
                                        View LinkedIn profile <ArrowRight size={17} />
                                    </a>
                                </div>
                            </article>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="as400"
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -18 }}
                            transition={{ duration: 0.8 }}
                            className="max-w-5xl"
                        >
                            <p className="mb-7 inline-block rounded-full border border-primary/15 bg-white/75 px-4 py-2 text-xs font-bold uppercase tracking-widest text-primary backdrop-blur-sm">
                                AS400 / IBM i expertise &middot; Development &middot; Support &middot; Migration
                            </p>
                            <h1 className="mb-7 text-4xl font-extrabold leading-[1.08] tracking-tight text-primary sm:text-5xl md:text-7xl">
                                Stabilize complex systems with <span className="bg-gradient-to-r from-primary via-primary to-secondary-ink bg-clip-text text-transparent">world-class AS400 / IBM i expertise.</span>
                            </h1>
                            <p className="mb-9 max-w-3xl text-lg leading-relaxed text-gray-700 md:text-xl">
                                Navagatha Tech has deep expertise in AS400 and IBM i development, support and migration. We help customers stabilize complex systems, reduce delivery risk and modernize critical applications.
                            </p>
                            <div className="flex flex-col gap-4 sm:flex-row">
                                <Link href="/contact?subject=IBM%20i%20project%20enquiry" className="flex items-center justify-center gap-2 rounded-full border border-primary/25 bg-white/75 px-7 py-4 font-bold text-primary backdrop-blur-sm transition-all hover:bg-white">
                                    Discuss a project <ArrowRight size={19} />
                                </Link>
                                <Link href="/it-subcontracting" className="flex items-center justify-center gap-2 rounded-full border border-primary/25 bg-white/60 px-7 py-4 font-bold text-primary backdrop-blur-sm transition-all hover:bg-white/85">
                                    Explore a delivery partnership <ArrowRight size={19} />
                                </Link>
                            </div>
                            <p className="mt-5 text-sm text-gray-700">Working with businesses and technology partners internationally</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="mt-8 flex items-center gap-2" aria-label="Hero slides">
                    {[0, 1, 2].map((slide) => (
                        <button
                            key={slide}
                            type="button"
                            aria-label={`Show hero slide ${slide + 1}`}
                            aria-current={activeSlide === slide}
                            onClick={() => setActiveSlide(slide)}
                            className={`h-2 rounded-full transition-all duration-500 ${activeSlide === slide ? "w-12 bg-primary" : "w-10 bg-primary/20 hover:bg-primary/40"}`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
