import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2, Code2, Handshake, Layers3 } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BusinessDivisions } from "@/components/BusinessDivisions";
import { getFAQPageSchema, getServiceSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Software Development & IT Delivery Partnerships",
  description: "Navagatha Tech helps businesses and technology partners deliver software projects, modernize applications and extend engineering capacity.",
  alternates: { canonical: "/" },
};

const services = [
  { name: "Custom Software Development", category: "Software Development", description: "Custom web, mobile and enterprise application engineering aligned to your requirements." },
  { name: "Application Modernization", category: "Application Modernization", description: "Improve existing applications and connect established platforms with modern systems." },
  { name: "Engineering Delivery Partnerships", category: "Technology Partnerships", description: "Project-based and white-label engineering support for technology consultancies and software firms." },
];

const faqs = [
  { question: "What kinds of engagements can we discuss?", answer: "We can discuss custom software projects, application modernization, subcontracting and white-label delivery, or dedicated technical resources. The right fit and available skills are confirmed against each request." },
  { question: "Can Navagatha Tech work with a consulting or software company?", answer: "Yes. We welcome conversations with technology firms that need project delivery support, specialist engineering capacity or a white-label development partner. Scope, responsibilities and confidentiality terms are agreed before work begins." },
  { question: "Where is Navagatha Tech based?", answer: "Navagatha Tech is based in Mumbai, India. Contact us to discuss working arrangements and time-zone overlap for your project." },
];

const engagementSteps = [
  { title: "Share the need", description: "Tell us about the outcome, existing systems, skills or delivery capacity you are looking for." },
  { title: "Confirm the fit", description: "We discuss scope, relevant experience, availability, responsibilities and a suitable engagement model." },
  { title: "Agree the plan", description: "If there is a fit, we document deliverables, communication, timelines and commercial terms before kickoff." },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-secondary selection:text-primary">
      {services.map((service) => <script key={service.name} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(getServiceSchema(service)) }} />)}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(getFAQPageSchema(faqs)) }} />
      <Header />
      <main>
        <section className="relative isolate overflow-hidden bg-primary pt-40 pb-24 md:pt-48 md:pb-32">
          {/* Pexels: People Looking at the Screen of a Computer, by Kampus Production (free video) */}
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
          <div aria-hidden="true" className="absolute inset-0 bg-white/60" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-white/85 via-white/65 to-white/45" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-white/55 via-transparent to-white/35" />
          <div className="container relative z-10 mx-auto px-6">
            <div className="max-w-5xl">
              <p className="mb-7 inline-block rounded-full border border-primary/15 bg-white/75 px-4 py-2 text-xs font-bold uppercase tracking-widest text-primary backdrop-blur-sm">Software development &middot; IT consulting &middot; Delivery partnerships</p>
              <h1 className="mb-7 text-4xl font-extrabold leading-[1.08] tracking-tight text-primary sm:text-5xl md:text-7xl">
                Software delivery for <span className="bg-gradient-to-r from-primary via-primary to-secondary-ink bg-clip-text text-transparent">businesses and technology partners.</span>
              </h1>
              <p className="mb-9 max-w-3xl text-lg leading-relaxed text-gray-700 md:text-xl">
                Navagatha Tech works with businesses, IT consultancies and software companies on custom development, application modernization and flexible engineering support. Start with a defined project or discuss capacity for your next delivery commitment.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link href="/contact?subject=Software%20project%20enquiry" className="flex items-center justify-center gap-2 rounded-full bg-secondary px-7 py-4 font-bold text-primary shadow-xl shadow-black/25 transition-all hover:bg-white">Discuss a project <ArrowRight size={19} /></Link>
                <Link href="/it-subcontracting" className="flex items-center justify-center gap-2 rounded-full border border-primary/25 bg-white/60 px-7 py-4 font-bold text-primary backdrop-blur-sm transition-all hover:bg-white/85">Explore a delivery partnership <ArrowRight size={19} /></Link>
              </div>
              <p className="mt-5 text-sm text-gray-700">Working with businesses and technology partners internationally</p>
            </div>
          </div>
        </section>

        <BusinessDivisions />

        <section id="about" className="py-16 md:py-20 bg-white" aria-labelledby="about-title">
          <div className="container mx-auto px-6 max-w-6xl">
            <div className="grid md:grid-cols-2 gap-10 md:gap-14 items-center">
              <div>
                <p className="text-secondary-ink font-bold uppercase tracking-widest mb-3">About Navagatha Tech</p>
                <h2 id="about-title" className="text-3xl md:text-4xl font-bold text-primary mb-5">A Mumbai-based technology services company</h2>
                <p className="text-lg text-foreground-muted leading-relaxed mb-4">Navagatha Tech Pvt. Ltd. is based in Mumbai, India. We work with businesses and technology companies on software development, application modernization and engineering delivery support.</p>
                <p className="text-lg text-foreground-muted leading-relaxed mb-6">We discuss each request against the experience, skills and availability relevant to the work. Where there is a fit, we agree the scope, responsibilities, communication and commercial terms before delivery begins.</p>
                <Link href="/contact" className="inline-flex items-center gap-2 text-primary font-bold hover:underline">Talk with our team <ArrowRight size={17} /></Link>
              </div>
              <article className="overflow-hidden rounded-3xl border border-gray-200 bg-background-alt shadow-sm">
                <Image src="/images/kaushlendra-singh.png" alt="Kaushlendra Singh, CEO of Navagatha Tech" width={758} height={504} className="h-72 w-full object-cover object-top sm:h-80" />
                <div className="p-6 sm:p-8">
                  <p className="text-xs font-bold uppercase tracking-[.18em] text-secondary-ink">Leadership</p>
                  <h3 className="mt-2 text-2xl font-bold text-primary">Kaushlendra Singh</h3>
                  <p className="mt-1 text-foreground-muted">Chief Executive Officer, Navagatha Tech</p>
                  <a href="https://www.linkedin.com/in/kaushlendra-singh-715688110/" target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full border border-primary/20 px-5 py-3 font-semibold text-primary transition hover:border-primary hover:bg-primary hover:text-white">View LinkedIn profile <ArrowRight size={17} /></a>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="py-20 md:py-24 bg-white" aria-labelledby="why-navagatha-title">
          <div className="container mx-auto px-6 max-w-6xl">
            <div className="max-w-3xl mb-12"><p className="text-secondary-ink font-bold tracking-widest uppercase mb-3">A clear starting point</p><h2 id="why-navagatha-title" className="text-3xl md:text-5xl font-bold text-primary mb-5">Agree the work before the work begins</h2><p className="text-lg text-foreground-muted leading-relaxed">Each engagement starts with a conversation about the business outcome, required skills and delivery expectations. We confirm the relevant experience and availability for your specific request before proposing a plan.</p></div>
            <div className="grid md:grid-cols-3 gap-6">{engagementSteps.map((step, index) => <article key={step.title} className="rounded-3xl border border-gray-100 bg-background-alt p-7"><span className="w-11 h-11 rounded-full bg-primary text-white font-bold grid place-items-center mb-5">{index + 1}</span><h3 className="text-xl font-bold text-primary mb-3">{step.title}</h3><p className="text-foreground-muted leading-relaxed">{step.description}</p></article>)}</div>
          </div>
        </section>

        <section id="capabilities" className="py-20 bg-background-alt" aria-labelledby="capabilities-title">
          <div className="container mx-auto px-6 max-w-6xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"><div className="max-w-3xl"><p className="text-secondary-ink font-bold tracking-widest uppercase mb-3">Capabilities</p><h2 id="capabilities-title" className="text-3xl md:text-5xl font-bold text-primary mb-4">Modern applications and established enterprise systems</h2><p className="text-lg text-foreground-muted">We discuss each requirement with you and confirm the skills and delivery capacity needed before work is proposed.</p></div><Link href="/services" className="shrink-0 inline-flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 text-primary font-bold rounded-full hover:border-secondary">Browse service areas <ArrowRight size={17} /></Link></div>
            <div className="grid md:grid-cols-3 gap-6">
              <article className="bg-white rounded-3xl p-8 border border-gray-100"><Code2 className="text-secondary mb-5" size={30} /><h3 className="text-xl font-bold text-primary mb-3">Custom software</h3><p className="text-foreground-muted leading-relaxed">Web and mobile applications, APIs, Java and .NET engineering, and application enhancement.</p></article>
              <article className="bg-white rounded-3xl p-8 border border-gray-100"><Layers3 className="text-secondary mb-5" size={30} /><h3 className="text-xl font-bold text-primary mb-3">Enterprise modernization</h3><p className="text-foreground-muted leading-relaxed">Support for SAP, IBM i / AS400 and other established platforms, scoped to your environment and goals.</p></article>
              <article className="bg-white rounded-3xl p-8 border border-gray-100"><Handshake className="text-secondary mb-5" size={30} /><h3 className="text-xl font-bold text-primary mb-3">Partner delivery</h3><p className="text-foreground-muted leading-relaxed">Project support, white-label development and technical resources for consulting and software firms.</p></article>
            </div>
          </div>
        </section>

        <section className="py-20 md:py-24 bg-background-alt text-primary">
          <div className="container mx-auto px-6 max-w-6xl grid lg:grid-cols-2 gap-12 items-center">
            <div><p className="text-secondary-ink font-bold uppercase tracking-widest mb-3">For delivery partners</p><h2 className="text-3xl md:text-5xl font-bold mb-6">Need dependable engineering capacity for a client project?</h2><p className="text-lg text-foreground-muted leading-relaxed">Discuss confidential subcontracting, white-label development or project-based engineering support. We can align on scope, roles, client-facing responsibilities, reporting and confidentiality before an engagement begins.</p></div>
            <div className="rounded-3xl bg-white border border-gray-200 p-8"><h3 className="text-xl font-bold text-primary mb-5">Useful details to include</h3><ul className="space-y-4 text-foreground-muted">{["The client or project context you can share", "Required skills and seniority", "Expected start date and duration", "Whether you need white-label or direct collaboration", "Any delivery or confidentiality requirements"].map(item => <li key={item} className="flex gap-3"><CheckCircle2 className="text-secondary shrink-0 mt-0.5" size={19} />{item}</li>)}</ul><Link href="/contact?subject=IT%20subcontracting%20partnership" className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-secondary text-primary font-bold rounded-full hover:bg-white">Discuss a partnership <ArrowRight size={17} /></Link></div>
          </div>
        </section>

          <section className="py-20 bg-background-alt"><div className="container mx-auto px-6 max-w-6xl"><div className="bg-white rounded-3xl p-8 md:p-14 border border-gray-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-8"><div><h2 className="text-3xl md:text-4xl font-bold text-primary mb-3">Have a project or partner requirement?</h2><p className="text-lg text-foreground-muted">Tell us what you need. We will review the request and confirm whether we are a fit.</p></div><Link href="/request-a-proposal" className="shrink-0 px-7 py-4 bg-primary text-white font-bold rounded-full flex items-center gap-2">Send a project brief <ArrowRight size={18} /></Link></div></div></section>
      </main>
      <Footer />
    </div>
  );
}
