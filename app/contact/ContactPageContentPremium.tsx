"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, Briefcase, CheckCircle2, Handshake, Loader2, Mail, MapPin, Phone, Send, Users2, type LucideIcon } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getContactPageSchema } from "@/lib/schema";
import { TurnstileWidget } from "@/components/TurnstileWidget";

type InquiryType = "project" | "partnership" | "resourcing";
type FormData = { name: string; email: string; company: string; country: string; message: string; subject: string };

type Audience = {
    id: InquiryType;
    title: string;
    description: string;
    icon: LucideIcon;
};

const audiences: Audience[] = [
    { id: "project", title: "Software project", description: "Build, improve or modernize an application.", icon: Briefcase },
    { id: "partnership", title: "Subcontracting", description: "Confidential delivery support for technology partners.", icon: Handshake },
    { id: "resourcing", title: "Dedicated resources", description: "Extend your team with qualified engineering capacity.", icon: Users2 },
];

function ContactForm() {
    const searchParams = useSearchParams();
    const subjectParam = searchParams.get("subject");
    const initialAudience: InquiryType = /partner|subcontract|white-label/.test((subjectParam || "").toLowerCase())
        ? "partnership"
        : /developer|resource/.test((subjectParam || "").toLowerCase())
            ? "resourcing"
            : "project";
    const [audience, setAudience] = useState<InquiryType>(initialAudience);
    const [form, setForm] = useState<FormData>({
        name: "",
        email: "",
        company: "",
        country: "",
        message: subjectParam
            ? `Hello Navagatha Tech,\n\nI would like to discuss: ${subjectParam.slice(0, 160)}.\n\nMy requirements are:`
            : "",
        subject: subjectParam?.slice(0, 160) || "Software project enquiry",
    });
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
    const [errorMessage, setErrorMessage] = useState("");
    const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
    const [challengeKey, setChallengeKey] = useState(0);
    const [consent, setConsent] = useState(false);
    const [website, setWebsite] = useState(""); // honeypot: must stay empty


    const validate = (name: keyof FormData, value: string) => {
        if (name === "name") {
            if (!value.trim()) return "Full name is required";
            if (value.trim().length < 2) return "Enter at least 2 characters";
        }
        if (name === "email") {
            if (!value.trim()) return "Work email is required";
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address";
        }
        if (name === "country" && !value.trim()) return "Country or region is required";
        if (name === "message") {
            if (!value.trim()) return "Please tell us how we can help";
            if (value.trim().split(/\s+/).length < 10) return "Please provide at least 10 words";
        }
        return "";
    };

    const updateField = (name: keyof FormData, value: string) => {
        setForm((current) => ({ ...current, [name]: value }));
        if (fieldErrors[name]) setFieldErrors((current) => ({ ...current, [name]: "" }));
    };

    const chooseAudience = (item: Audience) => {
        setAudience(item.id);
        setForm((current) => ({ ...current, subject: item.title }));
    };

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        const errors: Record<string, string> = {};
        (["name", "email", "country", "message"] as (keyof FormData)[]).forEach((name) => {
            const error = validate(name, form[name]);
            if (error) errors[name] = error;
        });
        if (Object.keys(errors).length) {
            setFieldErrors(errors);
            setStatus("error");
            setErrorMessage("Please complete the highlighted fields.");
            return;
        }

        if (!consent) {
            setStatus("error");
            setErrorMessage("Please accept the privacy notice to continue.");
            return;
        }
        if (!turnstileToken) {
            setStatus("error");
            setErrorMessage("Please complete the security check.");
            return;
        }
        setStatus("submitting");
        setErrorMessage("");
        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...form, inquiryType: audience, consent, website, turnstileToken }),
            });
            const result = await response.json().catch(() => ({}));
            setTurnstileToken(null);
            setChallengeKey((k) => k + 1);
            if (response.ok && result.success) {
                setStatus("success");
                setConsent(false);
                setForm({ name: "", email: "", company: "", country: "", message: "", subject: form.subject });
                setFieldErrors({});
            } else {
                setStatus("error");
                setErrorMessage(result.message || "Unable to send your enquiry. Please try again.");
            }
        } catch {
            setStatus("error");
            setErrorMessage("Unable to connect. Please check your connection and try again.");
        }
    };

    return (
        <>
            <section className="border-b border-gray-200 bg-white">
                <div className="mx-auto max-w-[1180px] px-5 pb-5 pt-2 sm:px-8 md:pb-6 md:pt-4">
                    <div>
                        <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-secondary-ink">Contact Navagatha Tech</p>
                        <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight text-primary sm:text-5xl md:text-[64px]">
                            How can we help?
                        </h1>
                        <p className="mt-5 max-w-full whitespace-normal text-base leading-relaxed text-gray-600 md:max-w-none md:whitespace-nowrap md:text-lg">
                            Tell us what you are building, the support you need, or the partnership you want to explore.
                        </p>
                    </div>
                </div>
            </section>

            <section className="bg-[#F7F9FC]">
                <div className="mx-auto grid max-w-[1180px] gap-8 px-5 py-5 sm:px-8 md:py-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
                    <aside className="h-fit lg:sticky lg:top-28">
                        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-[0_12px_40px_-28px_rgba(11,28,62,0.35)]">
                            <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white"><MapPin size={20} /></span>
                            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-secondary-ink">Registered office</p>
                            <p className="mb-4 text-lg font-bold leading-snug text-primary">Navagatha Tech Pvt. Ltd.</p>
                            <address className="not-italic text-sm leading-7 text-gray-600">
                                Office No. 112, A Wing, 1st Floor,<br />Crystal Plaza Premises,<br />Co-operative Society Ltd.,<br />New Link Road,<br />Opposite Infinity Mall,<br />Andheri (West),<br />Mumbai 400053, India.
                            </address>
                        </div>

                        <div className="mt-4 overflow-hidden rounded-2xl border border-gray-200 bg-white">
                            <a href="mailto:info@navagathatech.com" className="group flex items-center gap-4 border-b border-gray-100 p-5 transition hover:bg-gray-50">
                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EEF2F7] text-primary"><Mail size={18} /></span>
                                <span className="min-w-0"><span className="block text-[11px] font-bold uppercase tracking-wider text-gray-600">Email us</span><span className="mt-1 block truncate text-sm font-semibold text-primary">info@navagathatech.com</span></span>
                            </a>
                            <a href="tel:+912245705334" className="group flex items-center gap-4 p-5 transition hover:bg-gray-50">
                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EEF2F7] text-primary"><Phone size={18} /></span>
                                <span><span className="block text-[11px] font-bold uppercase tracking-wider text-gray-600">Call us</span><span className="mt-1 block text-sm font-semibold text-primary">+91 22 45705334</span></span>
                            </a>
                        </div>
                    </aside>

                    <div>
                        {!subjectParam && (
                            <div className="mb-8">
                                <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-gray-600">Type of enquiry</p>
                                <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Type of enquiry">
                                    {audiences.map((item) => {
                                        const selected = audience === item.id;
                                        const Icon = item.icon;
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                role="radio"
                                                aria-checked={selected}
                                                onClick={() => chooseAudience(item)}
                                                className={`relative min-h-[150px] rounded-2xl border p-5 text-left transition-all ${selected ? "border-gray-300 bg-[#F1F3F6] text-primary shadow-[0_12px_30px_-22px_rgba(11,28,62,0.45)]" : "border-gray-200 bg-white text-primary hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"}`}
                                            >
                                                {selected && <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-primary"><CheckCircle2 size={15} /></span>}
                                                <span className={`mb-5 flex h-10 w-10 items-center justify-center rounded-full ${selected ? "bg-white text-primary" : "bg-[#EEF2F7] text-primary"}`}><Icon size={19} /></span>
                                                <span className="block text-sm font-bold">{item.title}</span>
                                                <span className={`mt-1.5 block text-xs leading-relaxed ${selected ? "text-gray-600" : "text-gray-500"}`}>{item.description}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                            {status === "success" ? (
                                <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
                                    <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-600"><CheckCircle2 size={34} /></span>
                                    <h2 className="text-2xl font-bold text-primary">Message sent successfully</h2>
                                    <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-500">Thank you. Your enquiry has been received and our team will respond within 1–2 business days.</p>
                                    <button type="button" onClick={() => setStatus("idle")} className="mx-auto mt-7 flex items-center gap-2 rounded-full border border-gray-200 bg-white px-6 py-3 text-sm font-bold text-primary hover:border-secondary">Send another enquiry <ArrowRight size={16} /></button>
                                </div>
                            ) : (
                                <form onSubmit={submit} noValidate className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7 md:p-8">
                                    <div className="mb-7 flex items-end justify-between border-b border-gray-100 pb-5">
                                        <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-secondary-ink">Get in touch</p><h2 className="mt-2 text-2xl font-bold text-primary">Tell us about your needs</h2></div>
                                    </div>

                                    {status === "error" && <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"><AlertCircle size={18} className="mt-0.5 shrink-0" />{errorMessage}</div>}

                                    <div className="grid gap-5 md:grid-cols-2">
                                        <Field label="Full name" required id="contact-name" value={form.name} error={fieldErrors.name} onChange={(value) => updateField("name", value)} onBlur={() => setFieldErrors((current) => ({ ...current, name: validate("name", form.name) }))} />
                                        <Field label="Work email" required id="contact-email" type="email" value={form.email} error={fieldErrors.email} onChange={(value) => updateField("email", value)} onBlur={() => setFieldErrors((current) => ({ ...current, email: validate("email", form.email) }))} />
                                        <Field label="Company / organization" id="contact-company" value={form.company} onChange={(value) => updateField("company", value)} />
                                        <Field label="Country / region" required id="contact-country" value={form.country} error={fieldErrors.country} onChange={(value) => updateField("country", value)} onBlur={() => setFieldErrors((current) => ({ ...current, country: validate("country", form.country) }))} />
                                    </div>

                                    <div className="mt-5">
                                        <label htmlFor="contact-message" className="mb-2 block text-sm font-semibold text-gray-700">Project or partnership details <span className="text-red-500">*</span></label>
                                        <textarea id="contact-message" rows={6} maxLength={10000} value={form.message} onChange={(event) => updateField("message", event.target.value)} onBlur={() => setFieldErrors((current) => ({ ...current, message: validate("message", form.message) }))} aria-invalid={!!fieldErrors.message} className={`w-full resize-y rounded-xl border px-4 py-4 text-sm leading-7 text-gray-800 outline-none transition ${fieldErrors.message ? "border-red-300 bg-red-50/30" : "border-gray-200 bg-[#FBFCFE] focus:border-primary focus:ring-4 focus:ring-primary/5"}`} placeholder="What are you looking to build or deliver? Include the skills needed, target start date, expected duration, budget range, and any delivery or confidentiality requirements." />
                                        {fieldErrors.message ? <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-600"><AlertCircle size={13} />{fieldErrors.message}</p> : <p className="mt-2 text-right text-xs text-gray-600">Minimum 10 words • Maximum 10,000 characters</p>}
                                    </div>

                                    {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
                                    <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
                                        <label htmlFor="contact-website">Leave this field empty</label>
                                        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                                    </div>

                                    <div className="mt-5 flex items-start gap-3">
                                        <input id="contact-consent" type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 rounded border-gray-300" />
                                        <label htmlFor="contact-consent" className="text-xs leading-relaxed text-gray-700">I agree that Navagatha Tech Pvt. Ltd. may process the details I submit to respond to my enquiry, as described in the <Link href="/privacy-policy#forms" className="font-semibold text-primary underline">Privacy Notice</Link>. <span className="text-red-500">*</span></label>
                                    </div>

                                    <div className="mt-5">
                                        <TurnstileWidget action="contact" onToken={setTurnstileToken} resetKey={challengeKey} />
                                    </div>

                                    <div className="mt-6 flex flex-col gap-4 border-t border-gray-100 pt-6 sm:flex-row sm:items-center">
                                        <button type="submit" disabled={status === "submitting"} className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-7 text-sm font-bold text-primary transition hover:border-secondary disabled:cursor-not-allowed disabled:opacity-60">
                                            {status === "submitting" ? <><Loader2 size={18} className="animate-spin" />Sending…</> : <>Submit enquiry <Send size={17} /></>}
                                        </button>
                                        <p className="max-w-md text-xs leading-relaxed text-gray-600">Your enquiry is emailed to our team and handled through our email provider. We reply from the address you give us.</p>
                                    </div>
                                </form>
                            )}
                    </div>
                </div>
            </section>
        </>
    );
}

function Field({ label, id, value, onChange, onBlur, required, type = "text", error }: { label: string; id: string; value: string; onChange: (value: string) => void; onBlur?: () => void; required?: boolean; type?: string; error?: string }) {
    return (
        <div>
            <label htmlFor={id} className="mb-2 block text-sm font-semibold text-gray-700">{label}{required && <span className="text-red-500"> *</span>}</label>
            <input id={id} name={id} type={type} required={required} value={value} onChange={(event) => onChange(event.target.value)} onBlur={onBlur} aria-invalid={!!error} className={`h-12 w-full rounded-xl border px-4 text-sm text-gray-800 outline-none transition ${error ? "border-red-300 bg-red-50/30" : "border-gray-200 bg-[#FBFCFE] focus:border-primary focus:ring-4 focus:ring-primary/5"}`} />
            {error && <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"><AlertCircle size={13} />{error}</p>}
        </div>
    );
}

export function ContactPageContent() {
    const contactSchema = getContactPageSchema();
    return (
        <main className="pt-24">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }} />
            <Header />
            <div className="mx-auto max-w-[1180px] px-5 pt-1 sm:px-8">
                <Breadcrumbs items={[{ name: "Contact Us", url: "https://www.navagathatech.com/contact" }]} />
            </div>
            <Suspense fallback={<div className="min-h-[600px] bg-[#F7F9FC]" />}><ContactForm /></Suspense>
            <Footer />
        </main>
    );
}
