import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description: "How Navagatha Tech handles information submitted through website contact and careers forms.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return <div className="min-h-screen bg-white text-foreground"><Header /><main className="pt-36 pb-20"><article className="container mx-auto px-6 max-w-4xl">
    <p className="text-secondary-ink font-bold uppercase tracking-widest mb-3">Last updated 26 November 2026</p>
    <h1 className="text-4xl md:text-5xl font-bold text-primary mb-6">Privacy Notice</h1>
    <p className="text-lg text-foreground-muted leading-relaxed mb-10">This notice describes how Navagatha Tech Pvt. Ltd. handles information submitted through this website. It covers the contact and careers forms and should be read with any privacy rights that apply in your location.</p>
    <div className="space-y-9 text-foreground-muted leading-relaxed">
      <section><h2 className="text-2xl font-bold text-primary mb-3">Information you provide</h2><p>For a business enquiry, the website asks for your name, email address, company, country or region, enquiry subject and message. For a job application, the careers form may ask for your name, email address, phone number, experience, a message, the role and a resume attachment.</p></section>
      <section><h2 className="text-2xl font-bold text-primary mb-3">How we use it</h2><p>We use submitted information to respond to project, partnership and resource enquiries; to assess and manage job applications; and to communicate about those requests. Please do not include confidential or sensitive information unless it is needed for your enquiry and you are authorized to share it.</p></section>
      <section><h2 className="text-2xl font-bold text-primary mb-3">Email and service providers</h2><p>The website routes business enquiries to <a className="text-primary underline" href="mailto:info@navagathatech.com">info@navagathatech.com</a> and job applications to the company’s recruitment email. The application uses Resend to transmit these emails. Messages and attachments may therefore be handled by email and service providers involved in delivering the website and email service.</p></section>
      <section><h2 className="text-2xl font-bold text-primary mb-3">Retention and security</h2><p>We keep enquiry and application information for as long as it is needed to respond, manage recruitment, maintain relevant business records or meet legal obligations. Access should be limited to people who need the information for those purposes. No internet transmission or storage method can be guaranteed completely secure.</p></section>
      <section><h2 className="text-2xl font-bold text-primary mb-3">Your privacy requests</h2><p>Depending on the law that applies to you, you may have rights to request access to, correction of, or deletion of personal information. To ask a question or make a request, email <a className="text-primary underline" href="mailto:info@navagathatech.com?subject=Privacy%20request">info@navagathatech.com</a>. We may need to verify your identity and clarify the request before responding.</p></section>
      <section><h2 className="text-2xl font-bold text-primary mb-3">Company contact</h2><p>Navagatha Tech Pvt. Ltd., Office No. 112, A Wing, 1st Floor, Crystal Plaza Premises Co-operative Society Ltd., New Link Road, Andheri (West), Mumbai 400053, India. For general enquiries, use the <Link className="text-primary underline" href="/contact">contact form</Link>.</p></section>
    </div>
  </article></main><Footer /></div>;
}
