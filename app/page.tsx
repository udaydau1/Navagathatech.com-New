import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Code2, Handshake, Layers3 } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BusinessDivisions } from "@/components/BusinessDivisions";
import { getFAQPageSchema, getServiceSchema, serializeJsonLd } from "@/lib/schema";
import { HeroSlider } from "@/components/HeroSlider";

export const metadata: Metadata = {
  title: { absolute: "Navagatha Tech | AS400 / IBM i Expertise & Software Development" },
  description: "Navagatha Tech provides AS400 / IBM i development, support and modernization, along with custom software and engineering delivery for businesses and technology partners.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Navagatha Tech | AS400 / IBM i Expertise & Software Development",
    description: "AS400 / IBM i development, support and modernization, custom software, and engineering delivery from Navagatha Tech.",
    url: "https://www.navagathatech.com/",
  },
  twitter: {
    title: "Navagatha Tech | AS400 / IBM i Expertise & Software Development",
    description: "AS400 / IBM i development, support and modernization, custom software, and engineering delivery from Navagatha Tech.",
  },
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
      {services.map((service) => <script key={service.name} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(getServiceSchema(service)) }} />)}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(getFAQPageSchema(faqs)) }} />
      <Header />
      <main>
        <HeroSlider />

        <BusinessDivisions />

        <section className="pt-8 pb-10 md:pt-10 md:pb-12 bg-white" aria-labelledby="why-navagatha-title">
          <div className="container mx-auto px-6 max-w-6xl">
            <div className="max-w-3xl mb-12"><p className="text-secondary-ink font-bold tracking-widest uppercase mb-3">A clear starting point</p><h2 id="why-navagatha-title" className="text-3xl md:text-5xl font-bold text-primary mb-5">Agree the work before the work begins</h2><p className="text-lg text-foreground-muted leading-relaxed">Each engagement starts with a conversation about the business outcome, required skills and delivery expectations. We confirm the relevant experience and availability for your specific request before proposing a plan.</p></div>
            <div className="grid md:grid-cols-3 gap-6">{engagementSteps.map((step, index) => <article key={step.title} className="rounded-3xl border border-gray-100 bg-background-alt p-7"><span className="w-11 h-11 rounded-full bg-primary text-white font-bold grid place-items-center mb-5">{index + 1}</span><h3 className="text-xl font-bold text-primary mb-3">{step.title}</h3><p className="text-foreground-muted leading-relaxed">{step.description}</p></article>)}</div>
          </div>
        </section>

        <section id="capabilities" className="pt-10 pb-10 bg-background-alt" aria-labelledby="capabilities-title">
          <div className="container mx-auto px-6 max-w-6xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"><div className="max-w-3xl"><p className="text-secondary-ink font-bold tracking-widest uppercase mb-3">Capabilities</p><h2 id="capabilities-title" className="text-3xl md:text-5xl font-bold text-primary mb-4">Modern applications and established enterprise systems</h2><p className="text-lg text-foreground-muted">We discuss each requirement with you and confirm the skills and delivery capacity needed before work is proposed.</p></div><Link href="/services" className="shrink-0 inline-flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 text-primary font-bold rounded-full hover:border-secondary">Browse service areas <ArrowRight size={17} /></Link></div>
            <div className="grid md:grid-cols-3 gap-6">
              <article className="bg-white rounded-3xl p-8 border border-gray-100"><Code2 className="text-secondary mb-5" size={30} /><h3 className="text-xl font-bold text-primary mb-3">Custom software</h3><p className="text-foreground-muted leading-relaxed">Web and mobile applications, APIs, Java and .NET engineering, and application enhancement.</p></article>
              <article className="bg-white rounded-3xl p-8 border border-gray-100"><Layers3 className="text-secondary mb-5" size={30} /><h3 className="text-xl font-bold text-primary mb-3">Enterprise modernization</h3><p className="text-foreground-muted leading-relaxed">Support for SAP, IBM i / AS400 and other established platforms, scoped to your environment and goals.</p></article>
              <article className="bg-white rounded-3xl p-8 border border-gray-100"><Handshake className="text-secondary mb-5" size={30} /><h3 className="text-xl font-bold text-primary mb-3">Partner delivery</h3><p className="text-foreground-muted leading-relaxed">Project support, white-label development and technical resources for consulting and software firms.</p></article>
            </div>
          </div>
        </section>

        <section className="py-10 md:py-12 bg-background-alt text-primary">
          <div className="container mx-auto px-6 max-w-6xl grid lg:grid-cols-2 gap-12 items-center">
            <div><p className="text-secondary-ink font-bold uppercase tracking-widest mb-3">For delivery partners</p><h2 className="text-3xl md:text-5xl font-bold mb-6">Need dependable engineering capacity for a client project?</h2><p className="text-lg text-foreground-muted leading-relaxed">Discuss confidential subcontracting, white-label development or project-based engineering support. We can align on scope, roles, client-facing responsibilities, reporting and confidentiality before an engagement begins.</p></div>
            <div className="rounded-3xl bg-white border border-gray-200 p-8"><h3 className="text-xl font-bold text-primary mb-5">Useful details to include</h3><ul className="space-y-4 text-foreground-muted">{["The client or project context you can share", "Required skills and seniority", "Expected start date and duration", "Whether you need white-label or direct collaboration", "Any delivery or confidentiality requirements"].map(item => <li key={item} className="flex gap-3"><CheckCircle2 className="text-secondary shrink-0 mt-0.5" size={19} />{item}</li>)}</ul><Link href="/contact?subject=IT%20subcontracting%20partnership" className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 text-primary font-bold rounded-full hover:border-secondary">Discuss a partnership <ArrowRight size={17} /></Link></div>
          </div>
        </section>

        <section className="pt-4 pb-6 bg-background-alt">
          <div className="container mx-auto px-6 max-w-6xl">
            <div className="bg-white rounded-3xl p-6 md:px-8 md:py-7 border border-gray-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-primary mb-3">Have a project or partner requirement?</h2>
                <p className="text-lg text-foreground-muted">Tell us what you need. We will review the request and confirm whether we are a fit.</p>
              </div>
              <Link href="/request-a-proposal" className="shrink-0 px-5 py-3 bg-white text-primary border border-gray-200 font-semibold text-sm rounded-full flex items-center gap-2 hover:border-secondary">Send a project brief <ArrowRight size={18} /></Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
