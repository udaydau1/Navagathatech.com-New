"use client";

import { useState, useEffect, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, Phone, MapPin, Send, CheckCircle2, ChevronRight, Briefcase, Handshake, Users2, type LucideIcon } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getContactPageSchema } from "@/lib/schema";

type InquiryTypeId = "project" | "partnership" | "resourcing";

type InquiryType = {
    id: InquiryTypeId;
    label: string;
    icon: LucideIcon;
};

type ContactFormData = {
    name: string;
    email: string;
    company: string;
    subject: string;
    message: string;
    country: string;
};

const inquiryTypes: InquiryType[] = [
    { id: 'project', label: 'Software project', icon: Briefcase },
    { id: 'partnership', label: 'Subcontracting / white-label', icon: Handshake },
    { id: 'resourcing', label: 'Dedicated resources', icon: Users2 },
];

function ContactForm() {
    const searchParams = useSearchParams();
    const subjectParam = searchParams.get("subject");

    const [selectedType, setSelectedType] = useState<InquiryTypeId>("project");
    const [formData, setFormData] = useState<ContactFormData>({
        name: "",
        email: "",
        company: "",
        subject: "Software project enquiry",
        message: "",
        country: ""
    });

    useEffect(() => {
        if (subjectParam) {
            const subject = subjectParam.toLowerCase();
            if (/partner|subcontract|white-label/.test(subject)) setSelectedType("partnership");
            else if (/developer|resource/.test(subject)) setSelectedType("resourcing");
            setFormData(prev => ({
                ...prev,
                subject: subjectParam.slice(0, 160),
                message: `Hello Navagatha Tech,\n\nI would like to discuss: ${subjectParam.slice(0, 160)}.\n\nMy requirements are:`
            }));
        }
    }, [subjectParam]);

    const [errorMessage, setErrorMessage] = useState<string>("");
    const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

    const handleTypeChange = (type: InquiryTypeId, label: string) => {
        setSelectedType(type);
        setFormData({ ...formData, subject: label });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus("submitting");
        setErrorMessage("");

        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...formData, inquiryType: selectedType })
            });

            const result = await response.json();

            if (response.ok && result.success) {
                setStatus("success");
                setFormData({ name: "", email: "", company: "", subject: formData.subject, message: "", country: "" });
            } else {
                setErrorMessage(result.message || "An unexpected error occurred.");
                setStatus("error");
            }
        } catch (error) {
            console.error("Submission Error:", error);
            setErrorMessage("Failed to connect to the server. Please check your internet and try again.");
            setStatus("error");
        }
    };

    return (
        <div className="grid lg:grid-cols-12 gap-16">
            {/* Address & Info Panel */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="lg:col-span-4 space-y-10"
            >
                <div>
                    <h3 className="text-sm font-bold text-secondary uppercase tracking-[0.2em] mb-6">Registered Office</h3>
                    <div className="flex gap-4">
                        <div className="p-2.5 bg-primary/5 rounded-lg h-fit text-primary">
                            <MapPin size={24} />
                        </div>
                        <div className="text-gray-700 leading-relaxed text-lg">
                            <p className="font-bold text-primary mb-2">Navagatha Tech Pvt. Ltd.</p>
                            <p>
                                Office No. 112, A Wing, 1st Floor,<br />
                                Crystal Plaza Premises<br />
                                Co-operative Society Ltd.,<br />
                                New Link Road,<br />
                                Opposite Infinity Mall,<br />
                                Andheri (West),<br />
                                Mumbai 400053, India.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="p-1 w-full bg-gradient-to-r from-gray-100 to-transparent my-10" />

                <div className="space-y-8">
                    <a href="mailto:info@navagathatech.com" className="flex items-center gap-4 group">
                        <div className="p-4 bg-primary rounded-xl text-white group-hover:bg-secondary transition-colors">
                            <Mail size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Mail us at</p>
                            <p className="text-xl font-bold text-primary">info@navagathatech.com</p>
                        </div>
                    </a>
                    <a href="tel:+912245705334" className="flex items-center gap-4 group">
                        <div className="p-4 bg-primary/5 rounded-xl text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                            <Phone size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Business Support</p>
                            <p className="text-xl font-bold text-primary">+91 22 45705334</p>
                        </div>
                    </a>
                </div>

                <div className="bg-primary/5 p-8 rounded-3xl border border-primary/5">
                    <h4 className="font-bold text-primary mb-3">What happens next</h4>
                    <p className="text-sm text-gray-600 leading-relaxed">
                        We review each enquiry and follow up using the contact details you provide. Please include your target timing and the skills or outcomes you need.
                    </p>
                </div>
            </motion.div>

            {/* Dynamic Form Area */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="lg:col-span-8"
            >
                {/* Choose the enquiry path */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                        {inquiryTypes.map((type) => (
                            <button
                                key={type.id}
                                onClick={() => handleTypeChange(type.id, type.label)}
                                aria-pressed={selectedType === type.id}
                                className={`group flex flex-col items-center justify-center p-8 rounded-2xl border-2 transition-all duration-500 ${selectedType === type.id
                                    ? 'border-primary bg-primary text-white shadow-2xl scale-[1.03]'
                                    : 'border-gray-200 bg-white hover:border-primary/30 hover:shadow-xl'
                                    } focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-secondary/50`}
                            >
                                <div className={`p-4 rounded-xl mb-4 transition-colors ${selectedType === type.id ? 'bg-white/10' : 'bg-primary/5 group-hover:bg-primary/10'
                                    }`}>
                                    <type.icon size={24} className={selectedType === type.id ? 'text-secondary' : 'text-primary'} />
                                </div>
                                <span className="text-sm font-bold tracking-tight">{type.label}</span>
                            </button>
                        ))}
                </div>

                <AnimatePresence mode="wait">
                    {status === "success" ? (
                        <motion.div
                            key="success"
                            role="status"
                            aria-live="polite"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="bg-white p-16 rounded-[40px] shadow-2xl border border-primary/5 text-center flex flex-col items-center justify-center min-h-[600px]"
                        >
                            <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center text-green-500 mb-8 border border-green-100">
                                <CheckCircle2 size={48} className="animate-bounce" />
                            </div>
                            <h2 className="text-4xl font-bold text-primary mb-4">Submission Successful</h2>
                            <p className="text-xl text-gray-500 mb-10 max-w-md">
                                Your message has been sent to our team. We will review it and reply if we can support your request.
                            </p>
                            <button
                                onClick={() => setStatus("idle")}
                                className="px-12 py-5 bg-primary text-white font-bold rounded-full hover:bg-primary/90 transition-all flex items-center gap-3 group"
                            >
                                Send another inquiry
                                <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="form"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white p-10 md:p-14 rounded-[40px] shadow-2xl border border-gray-100"
                        >
                            <div className="mb-10">
                                <h3 className="text-2xl font-bold text-primary mb-2">
                                    {subjectParam ? "Tell us about your requirement" : "Start a project or partnership conversation"}
                                </h3>
                                <p className="text-gray-500">Share enough context for us to understand the request and assess whether we are a fit.</p>
                            </div>

                            {status === "error" && (
                                <div role="alert" className="mb-8 p-5 bg-red-50 text-red-700 rounded-2xl text-sm font-bold border border-red-100 flex gap-3 items-center">
                                    <div className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                                    {errorMessage || "Error processing request. Please try again or email info@navagathatech.com"}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-8">
                                <div className="grid md:grid-cols-2 gap-8">
                                    <div className="relative">
                                        <input
                                            id="contact-name" name="name" autoComplete="name" maxLength={150} type="text" required
                                            placeholder=" "
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="peer w-full pt-8 pb-3 bg-transparent border-b-2 border-gray-100 focus:border-primary transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary text-lg font-medium"
                                        />
                                        <label htmlFor="contact-name" className="absolute left-0 top-0 text-sm font-bold text-gray-600 uppercase tracking-widest transition-all peer-placeholder-shown:top-8 peer-placeholder-shown:text-gray-500 peer-focus:top-0 peer-focus:text-primary">Full Name *</label>
                                    </div>
                                    <div className="relative">
                                        <input
                                            id="contact-email" name="email" autoComplete="email" maxLength={254} type="email" required
                                            placeholder=" "
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="peer w-full pt-8 pb-3 bg-transparent border-b-2 border-gray-100 focus:border-primary transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary text-lg font-medium"
                                        />
                                        <label htmlFor="contact-email" className="absolute left-0 top-0 text-sm font-bold text-gray-600 uppercase tracking-widest transition-all peer-placeholder-shown:top-8 peer-placeholder-shown:text-gray-500 peer-focus:top-0 peer-focus:text-primary">Work Email *</label>
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-8">
                                    <div className="relative">
                                        <input
                                            id="contact-company" name="company" autoComplete="organization" maxLength={200} type="text"
                                            placeholder=" "
                                            value={formData.company}
                                            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                            className="peer w-full pt-8 pb-3 bg-transparent border-b-2 border-gray-100 focus:border-primary transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary text-lg font-medium"
                                        />
                                        <label htmlFor="contact-company" className="absolute left-0 top-0 text-sm font-bold text-gray-600 uppercase tracking-widest transition-all peer-placeholder-shown:top-8 peer-placeholder-shown:text-gray-500 peer-focus:top-0 peer-focus:text-primary">Company / Organization</label>
                                    </div>
                                    <div className="relative">
                                        <input
                                            id="contact-country" name="country" autoComplete="country-name" maxLength={100} type="text" required
                                            placeholder=" "
                                            value={formData.country}
                                            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                                            className="peer w-full pt-8 pb-3 bg-transparent border-b-2 border-gray-100 focus:border-primary transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary text-lg font-medium"
                                        />
                                        <label htmlFor="contact-country" className="absolute left-0 top-0 text-sm font-bold text-gray-600 uppercase tracking-widest transition-all peer-placeholder-shown:top-8 peer-placeholder-shown:text-gray-500 peer-focus:top-0 peer-focus:text-primary">Country / Region *</label>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label htmlFor="contact-message" className="text-sm font-bold text-gray-400 uppercase tracking-widest">Project or partnership details *</label>
                                    <textarea
                                        id="contact-message" name="message" required rows={5} maxLength={10000}
                                        placeholder="What are you looking to build or deliver? Include the skills needed, target start date, expected duration, and any delivery or confidentiality requirements."
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        className="w-full p-6 bg-gray-50 border-2 border-gray-50 rounded-[24px] focus:bg-white focus:border-primary/20 transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary text-lg resize-none"
                                    />
                                </div>

                                <div className="flex flex-col md:flex-row items-center gap-8 pt-6">
                                    <button
                                        type="submit"
                                        disabled={status === "submitting"}
                                        className="w-full md:w-fit px-12 py-5 bg-primary text-white font-bold rounded-full hover:bg-primary/90 transition-all shadow-xl shadow-primary/10 flex items-center justify-center gap-4 disabled:opacity-70 disabled:cursor-not-allowed group"
                                    >
                                        {status === "submitting" ? (
                                            <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                                        ) : (
                                            <>
                                                SUBMIT REQUEST
                                                <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                            </>
                                        )}
                                    </button>
                                    <p className="text-xs text-gray-600 leading-relaxed max-w-xs">
                                        We will use these details to respond to your enquiry. See our <Link className="underline text-primary" href="/privacy-policy">Privacy Notice</Link> for information about form data.
                                    </p>
                                </div>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
}

export function ContactPageContent() {
    const contactSchema = getContactPageSchema();

    return (
        <main className="pt-24">
            {/* ContactPage Schema */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
            />

            <Header />

            {/* Breadcrumbs */}
            <div className="container mx-auto px-6 max-w-6xl pt-6">
                <Breadcrumbs
                    items={[
                        { name: "Contact", url: "https://www.navagathatech.com/contact" }
                    ]}
                />
            </div>

            {/* Hero Head */}
            <div className="bg-[#F8FAFC] py-20 border-b border-gray-100 mt-6">
                <div className="container mx-auto px-6 max-w-6xl">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-12">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="max-w-2xl"
                        >
                            <h1 className="text-5xl md:text-7xl font-light text-primary mb-6 leading-tight">
                                What&apos;s on <br />
                                <span className="font-bold">your mind?</span>
                            </h1>
                            <p className="text-xl text-gray-600 leading-relaxed">
                                We&apos;re here to help! Tell us what you&apos;re looking for and we&apos;ll get you connected to the right people.
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="hidden md:block w-72 h-72 relative"
                        >
                            <div className="absolute inset-0 bg-primary/5 rounded-full blur-3xl animate-pulse" />
                            <div className="relative z-10 w-full h-full border-[12px] border-secondary/20 rounded-full flex items-center justify-center p-8">
                                <Mail className="w-32 h-32 text-primary/10" />
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 max-w-6xl mt-20">
                <Suspense fallback={<div className="min-h-[600px] flex items-center justify-center text-primary font-bold">Loading form...</div>}>
                    <ContactForm />
                </Suspense>
            </div>

            <Footer />
        </main>
    );
}
