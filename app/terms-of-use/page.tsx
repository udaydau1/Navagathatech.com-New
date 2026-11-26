import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Website Terms",
  description: "Terms for using the Navagatha Tech website and its general service information.",
  alternates: { canonical: "/terms-of-use" },
};

export default function WebsiteTermsPage() {
  return <div className="min-h-screen bg-white text-foreground"><Header /><main className="pt-36 pb-20"><article className="container mx-auto px-6 max-w-4xl">
    <p className="text-secondary-ink font-bold uppercase tracking-widest mb-3">Last updated 26 November 2026</p>
    <h1 className="text-4xl md:text-5xl font-bold text-primary mb-6">Website Terms</h1>
    <p className="text-lg text-foreground-muted leading-relaxed mb-10">These terms apply to your use of the Navagatha Tech website. They describe use of the website only; they are not a contract for software development, consulting, staffing or other services.</p>
    <div className="space-y-9 text-foreground-muted leading-relaxed">
      <section><h2 className="text-2xl font-bold text-primary mb-3">Website information</h2><p>Service descriptions are general information. Whether a service, skill or delivery model is suitable depends on the project scope, confirmed team experience and availability, and an agreed written proposal or contract.</p></section>
      <section><h2 className="text-2xl font-bold text-primary mb-3">No service agreement through the website</h2><p>Submitting an enquiry or receiving a response does not by itself create a client, supplier, employment or partnership agreement. Any engagement is subject to separately agreed scope, fees, responsibilities, confidentiality and other written terms.</p></section>
      <section><h2 className="text-2xl font-bold text-primary mb-3">Acceptable use</h2><p>Do not use the website unlawfully, attempt to disrupt its operation, access systems without authorization, or submit content that infringes another person’s rights. You are responsible for ensuring you have permission to share information and files submitted through the forms.</p></section>
      <section><h2 className="text-2xl font-bold text-primary mb-3">Third-party services and links</h2><p>The website may link to third-party sites or use external providers to operate forms and communications. Navagatha Tech does not control third-party websites and their own terms and privacy notices apply to your use of them.</p></section>
      <section><h2 className="text-2xl font-bold text-primary mb-3">Updates and contact</h2><p>Website content and these terms may be updated. For questions about the website or a potential engagement, contact <a className="text-primary underline" href="mailto:info@navagathatech.com">info@navagathatech.com</a> or use the <Link className="text-primary underline" href="/contact">contact page</Link>.</p></section>
    </div>
  </article></main><Footer /></div>;
}
