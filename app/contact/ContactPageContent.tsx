"use client";

import { useState, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, Phone, MapPin, Send, CheckCircle2, ChevronRight, Briefcase, Handshake, Users2, Loader2, AlertCircle, type LucideIcon } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getContactPageSchema, serializeJsonLd } from "@/lib/schema";

type InquiryTypeId = "project" | "partnership" | "resourcing";

type InquiryType = {
    id: InquiryTypeId;
    label: string;
    icon: LucideIcon;
    description: string;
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
    { id: 'project', label: 'Software project', icon: Briefcase, description: 'Custom development, modernization, or new product build' },
    { id: 'partnership', label: 'Subcontracting / white-label', icon: Handshake, description: 'Confidential delivery support for your client engagements' },
    { id: 'resourcing', label: 'Dedicated resources', icon: Users2, description: 'Long-term engineering capacity for your team or clients' },
];

function ContactForm() {
    const searchParams = useSearchParams();
    const subjectParam = searchParams.get("subject");

    const initialType: InquiryTypeId = /partner|subcontract|white-label/.test((subjectParam || "").toLowerCase())
        ? "partnership"
        : /developer|resource/.test((subjectParam || "").toLowerCase())
            ? "resourcing"
            : "project";
    const [selectedType, setSelectedType] = useState<InquiryTypeId>(initialType);
    const [formData, setFormData] = useState<ContactFormData>({
        name: "",
        email: "",
        company: "",
        subject: subjectParam?.slice(0, 160) || "Software project enquiry",
        message: subjectParam
            ? `Hello Navagatha Tech,\n\nI would like to discuss: ${subjectParam.slice(0, 160)}.\n\nMy requirements are:`
            : "",
        country: ""
    });

    const [errorMessage, setErrorMessage] = useState<string>("");
    const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const validateField = (name: string, value: string): string => {
        switch (name) {
            case "name":
                if (!value.trim()) return "Full name is required";
                if (value.trim().length < 2) return "Name must be at least 2 characters";
                break;
            case "email":
                if (!value.trim()) return "Email is required";
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address";
                break;
            case "country":
                if (!value.trim()) return "Country/Region is required";
                break;
            case "message":
                if (!value.trim()) return "Message is required";
                if (value.trim().split(/\s+/).length < 10) return "Please provide more details (minimum 10 words)";
                break;
        }
        return "";
    };

    const handleBlur = (name: string, value: string) => {
        const error = validateField(name, value);
        setFieldErrors(prev => ({ ...prev, [name]: error }));
    };

    const handleChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error on typing
        if (fieldErrors[name]) {
            setFieldErrors(prev => ({ ...prev, [name]: "" }));
        }
    };

    const handleTypeChange = (type: InquiryTypeId, label: string) => {
        setSelectedType(type);
        setFormData({ ...formData, subject: label });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validate all fields
        const errors: Record<string, string> = {};
        Object.keys(formData).forEach(key => {
            const error = validateField(key, formData[key as keyof ContactFormData]);
            if (error) errors[key] = error;
        });
        
        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            setErrorMessage("Please fix the errors above and try again.");
            setStatus("error");
            return;
        }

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
                setFieldErrors({});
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
        <div className="grid lg:grid-cols-12 gap-10 xl:gap-16">
            {/* Address & Info Panel */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="lg:col-span-4 xl:col-span-3 space-y-7"
            >
                {/* Registered Office - Premium Card */}
                <div className="bg-white rounded-3xl p-7 md:p-9 border border-gray-100 shadow-sm hover:shadow-xl transition-shadow duration-300 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
                    <div className="relative">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-primary/70 text-white mb-6 shadow-lg shadow-primary/20">
                            <MapPin size={22} />
                        </div>
                        <h3 className="text-sm font-bold text-secondary uppercase tracking-[0.2em] mb-2">Registered Office</h3>
                        <p className="text-primary font-bold text-lg mb-4">Navagatha Tech Pvt. Ltd.</p>
                        <address className="not-italic text-gray-600 leading-relaxed text-sm" style={{ lineHeight: 1.8 }}>
                            Office No. 112, A Wing, 1st Floor,<br />
                            Crystal Plaza Premises<br />
                            Co-operative Society Ltd.,<br />
                            New Link Road,<br />
                            Opposite Infinity Mall,<br />
                            Andheri (West),<br />
                            Mumbai 400053, India.
                        </address>
                    </div>
                </div>

                {/* Contact Methods - Premium Cards */}
                <div className="space-y-4">
                    <a href="mailto:info@navagathatech.com" className="group relative flex items-start gap-4 p-6 rounded-2xl bg-white border border-gray-100 hover:border-primary/30 hover:shadow-xl transition-all duration-300 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative flex-shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
                            <Mail size={20} />
                        </div>
                        <div className="relative min-w-0 flex-1">
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Email us</p>
                            <p className="text-base font-semibold text-primary group-hover:underline break-all">info@navagathatech.com</p>
                        </div>
                        <div className="relative ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-primary">
                            <ChevronRight size={18} />
                        </div>
                    </a>
                    <a href="tel:+912245705334" className="group relative flex items-start gap-4 p-6 rounded-2xl bg-white border border-gray-100 hover:border-primary/30 hover:shadow-xl transition-all duration-300 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative flex-shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
                            <Phone size={20} />
                        </div>
                        <div className="relative min-w-0 flex-1">
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Call us</p>
                            <p className="text-base font-semibold text-primary break-all">+91 22 45705334</p>
                        </div>
                        <div className="relative ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-primary">
                            <ChevronRight size={18} />
                        </div>
                    </a>
                </div>

                {/* What happens next - Premium Gradient Card */}
                <div className="relative rounded-3xl p-7 md:p-9 text-white overflow-hidden bg-gradient-to-br from-primary via-primary to-[#0D1F45] shadow-xl shadow-primary/25">
                    <div className="absolute top-0 right-0 w-72 h-72 bg-secondary/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-secondary/5 rounded-full blur-3xl" />
                    <div className="relative">
                        <h4 className="font-bold mb-5 text-lg tracking-tight">What happens next</h4>
                        <ol className="space-y-4 text-sm" style={{ lineHeight: 1.7 }}>
                            <li className="flex gap-3 group">
                                <span className="w-7 h-7 rounded-full bg-secondary/20 flex items-center justify-center text-xs font-bold shrink-0 group-hover:bg-secondary group-hover:text-primary transition-colors duration-300">1</span>
                                <span className="opacity-90">We review your brief within 1–2 business days.</span>
                            </li>
                            <li className="flex gap-3 group">
                                <span className="w-7 h-7 rounded-full bg-secondary/20 flex items-center justify-center text-xs font-bold shrink-0 group-hover:bg-secondary group-hover:text-primary transition-colors duration-300">2</span>
                                <span className="opacity-90">If we are a fit, we schedule a brief call to clarify scope.</span>
                            </li>
                            <li className="flex gap-3 group">
                                <span className="w-7 h-7 rounded-full bg-secondary/20 flex items-center justify-center text-xs font-bold shrink-0 group-hover:bg-secondary group-hover:text-primary transition-colors duration-300">3</span>
                                <span className="opacity-90">We send a proposal with deliverables, timeline &amp; terms.</span>
                            </li>
                            <li className="flex gap-3 group">
                                <span className="w-7 h-7 rounded-full bg-secondary/20 flex items-center justify-center text-xs font-bold shrink-0 group-hover:bg-secondary group-hover:text-primary transition-colors duration-300">4</span>
                                <span className="opacity-90">Upon agreement, we kick off with a clear plan.</span>
                            </li>
                        </ol>
                    </div>
                </div>
            </motion.div>

            {/* Form Area */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="lg:col-span-8 xl:col-span-9"
            >
                {/* Inquiry Type Selector */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <label className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 block">Type of enquiry</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4" role="radiogroup" aria-label="Enquiry type">
                        {inquiryTypes.map((type) => (
                            <button
                                key={type.id}
                                onClick={() => handleTypeChange(type.id, type.label)}
                                aria-checked={selectedType === type.id}
                                role="radio"
                                className={`group relative flex flex-col items-start p-5 rounded-2xl border-2 transition-all duration-300 ${
                                    selectedType === type.id
                                        ? 'border-primary bg-primary text-white shadow-xl'
                                        : 'border-gray-100 bg-white hover:border-primary/30 hover:shadow-md hover:bg-gray-50'
                                } focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20`}
                            >
                                <div className={`p-3 rounded-xl mb-3 transition-colors ${selectedType === type.id ? 'bg-white/10' : 'bg-primary/5'}`}>
                                    <type.icon size={22} className={selectedType === type.id ? 'text-secondary' : 'text-primary'} />
                                </div>
                                <span className="font-semibold text-sm tracking-tight">{type.label}</span>
                                <p className={`text-xs mt-1 leading-relaxed ${selectedType === type.id ? 'text-white/70' : 'text-gray-500'}`}>{type.description}</p>
                                {selectedType === type.id && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="absolute -top-2 -right-2 w-6 h-6 bg-secondary rounded-full flex items-center justify-center"
                                    >
                                        <CheckCircle2 size={14} className="text-primary" />
                                    </motion.div>
                                )}
                            </button>
                        ))}
                    </div>
                </motion.div>

                <AnimatePresence mode="wait">
                    {status === "success" ? (
                        <motion.div
                            key="success"
                            role="status"
                            aria-live="polite"
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.4 }}
                            className="bg-white rounded-3xl shadow-2xl border border-primary/5 p-10 md:p-16 text-center max-w-2xl mx-auto"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                                className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center text-green-500 mx-auto mb-6 border border-green-100"
                            >
                                <CheckCircle2 size={40} />
                            </motion.div>
                            <h2 className="text-3xl font-bold text-primary mb-3">Message Sent Successfully</h2>
                            <p className="text-lg text-gray-500 mb-8 max-w-md mx-auto">
                                Thank you! Your enquiry has been received. Our team will review it and get back to you within 1–2 business days.
                            </p>
                            <button
                                onClick={() => setStatus("idle")}
                                className="px-8 py-3 bg-primary text-white font-semibold rounded-xl hover:bg-primary/90 transition-all flex items-center justify-center gap-2 mx-auto group"
                            >
                                Send another enquiry
                                <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="form"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3 }}
                            className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 md:p-10"
                        >
                            {status === "error" && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    role="alert"
                                    className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl text-sm font-medium border border-red-100 flex gap-3 items-start"
                                >
                                    <AlertCircle size={20} className="shrink-0 mt-0.5" />
                                    <div>{errorMessage || "Error processing request. Please try again or email info@navagathatech.com"}</div>
                                </motion.div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="relative">
                                        <input
                                            id="contact-name"
                                            name="name"
                                            autoComplete="name"
                                            maxLength={150}
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => handleChange("name", e.target.value)}
                                            onBlur={(e) => handleBlur("name", e.target.value)}
                                            aria-invalid={!!fieldErrors.name}
                                            aria-describedby={fieldErrors.name ? "name-error" : undefined}
                                            className={`peer w-full px-4 py-3.5 bg-gray-50 border-2 rounded-xl text-base font-medium transition-all duration-200 outline-none ${
                                                fieldErrors.name
                                                    ? 'border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-200'
                                                    : 'border-gray-100 focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-gray-200'
                                            }`}
                                            placeholder=" "
                                        />
                                        <label htmlFor="contact-name" className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-medium text-gray-400 transition-all duration-200 pointer-events-none peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-gray-400 peer-focus:top-2 peer-focus:-translate-y-3 peer-focus:text-xs peer-focus:text-primary peer-focus:font-semibold peer-focus:bg-white peer-focus:px-1">
                                            Full Name <span className="text-red-500" aria-hidden="true">*</span>
                                        </label>
                                        {fieldErrors.name && (
                                            <p id="name-error" className="mt-1.5 text-sm text-red-600 flex items-center gap-1" role="alert">
                                                <AlertCircle size={12} />
                                                {fieldErrors.name}
                                            </p>
                                        )}
                                    </div>
                                    <div className="relative">
                                        <input
                                            id="contact-email"
                                            name="email"
                                            autoComplete="email"
                                            maxLength={254}
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={(e) => handleChange("email", e.target.value)}
                                            onBlur={(e) => handleBlur("email", e.target.value)}
                                            aria-invalid={!!fieldErrors.email}
                                            aria-describedby={fieldErrors.email ? "email-error" : undefined}
                                            className={`peer w-full px-4 py-3.5 bg-gray-50 border-2 rounded-xl text-base font-medium transition-all duration-200 outline-none ${
                                                fieldErrors.email
                                                    ? 'border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-200'
                                                    : 'border-gray-100 focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-gray-200'
                                            }`}
                                            placeholder=" "
                                        />
                                        <label htmlFor="contact-email" className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-medium text-gray-400 transition-all duration-200 pointer-events-none peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-gray-400 peer-focus:top-2 peer-focus:-translate-y-3 peer-focus:text-xs peer-focus:text-primary peer-focus:font-semibold peer-focus:bg-white peer-focus:px-1">
                                            Work Email <span className="text-red-500" aria-hidden="true">*</span>
                                        </label>
                                        {fieldErrors.email && (
                                            <p id="email-error" className="mt-1.5 text-sm text-red-600 flex items-center gap-1" role="alert">
                                                <AlertCircle size={12} />
                                                {fieldErrors.email}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="relative">
                                        <input
                                            id="contact-company"
                                            name="company"
                                            autoComplete="organization"
                                            maxLength={200}
                                            type="text"
                                            value={formData.company}
                                            onChange={(e) => handleChange("company", e.target.value)}
                                            className="peer w-full px-4 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl text-base font-medium transition-all duration-200 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-gray-200"
                                            placeholder=" "
                                        />
                                        <label htmlFor="contact-company" className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-medium text-gray-400 transition-all duration-200 pointer-events-none peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-gray-400 peer-focus:top-2 peer-focus:-translate-y-3 peer-focus:text-xs peer-focus:text-primary peer-focus:font-semibold peer-focus:bg-white peer-focus:px-1">
                                            Company / Organization
                                        </label>
                                    </div>
                                    <div className="relative">
                                        <input
                                            id="contact-country"
                                            name="country"
                                            autoComplete="country-name"
                                            maxLength={100}
                                            type="text"
                                            required
                                            value={formData.country}
                                            onChange={(e) => handleChange("country", e.target.value)}
                                            onBlur={(e) => handleBlur("country", e.target.value)}
                                            aria-invalid={!!fieldErrors.country}
                                            aria-describedby={fieldErrors.country ? "country-error" : undefined}
                                            className={`peer w-full px-4 py-3.5 bg-gray-50 border-2 rounded-xl text-base font-medium transition-all duration-200 outline-none ${
                                                fieldErrors.country
                                                    ? 'border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-200'
                                                    : 'border-gray-100 focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-gray-200'
                                            }`}
                                            placeholder=" "
                                        />
                                        <label htmlFor="contact-country" className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-medium text-gray-400 transition-all duration-200 pointer-events-none peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-gray-400 peer-focus:top-2 peer-focus:-translate-y-3 peer-focus:text-xs peer-focus:text-primary peer-focus:font-semibold peer-focus:bg-white peer-focus:px-1">
                                            Country / Region <span className="text-red-500" aria-hidden="true">*</span>
                                        </label>
                                        {fieldErrors.country && (
                                            <p id="country-error" className="mt-1.5 text-sm text-red-600 flex items-center gap-1" role="alert">
                                                <AlertCircle size={12} />
                                                {fieldErrors.country}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="contact-message" className="block text-sm font-semibold text-gray-600 mb-2">
                                        Project or partnership details <span className="text-red-500" aria-hidden="true">*</span>
                                    </label>
                                    <textarea
                                        id="contact-message"
                                        name="message"
                                        required
                                        rows={6}
                                        maxLength={10000}
                                        value={formData.message}
                                        onChange={(e) => handleChange("message", e.target.value)}
                                        onBlur={(e) => handleBlur("message", e.target.value)}
                                        aria-invalid={!!fieldErrors.message}
                                        aria-describedby={fieldErrors.message ? "message-error" : "message-hint"}
                                        className={`w-full px-4 py-4 bg-gray-50 border-2 rounded-2xl text-base font-medium transition-all duration-200 outline-none resize-none ${
                                            fieldErrors.message
                                                ? 'border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-200'
                                                : 'border-gray-100 focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-gray-200'
                                        }`}
                                        placeholder="What are you looking to build or deliver? Include the skills needed, target start date, expected duration, budget range (optional), and any delivery or confidentiality requirements."
                                    />
                                    {fieldErrors.message ? (
                                        <p id="message-error" className="mt-1.5 text-sm text-red-600 flex items-center gap-1" role="alert">
                                            <AlertCircle size={12} />
                                            {fieldErrors.message}
                                        </p>
                                    ) : (
                                        <p id="message-hint" className="mt-1.5 text-sm text-gray-400">Minimum 10 words • Max 10,000 characters</p>
                                    )}
                                </div>

                                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-4 border-t border-gray-100">
                                    <button
                                        type="submit"
                                        disabled={status === "submitting"}
                                        className="w-full sm:w-auto px-8 py-3.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary/90 active:scale-[0.98] transition-all shadow-lg shadow-primary/10 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed group text-base"
                                    >
                                        {status === "submitting" ? (
                                            <>
                                                <Loader2 size={20} className="animate-spin" />
                                                Sending...
                                            </>) : (
                                                <>
                                                    Submit Enquiry
                                                    <Send size={18} className="group-hover:translate-x-1 transition-transform" />
                                                </>
                                            )}
                                    </button>
                                    <p className="text-xs text-gray-500 leading-relaxed max-w-sm text-center sm:text-left">
                                        We will use these details to respond to your enquiry. See our{" "}
                                        <Link className="underline text-primary hover:text-secondary" href="/privacy-policy">Privacy Notice</Link>
                                        {" "}for information about form data.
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
                dangerouslySetInnerHTML={{ __html: serializeJsonLd(contactSchema) }}
            />

            <Header />

            {/* Breadcrumbs */}
            <div className="container mx-auto px-6 max-w-6xl pt-6">
                <Breadcrumbs
                    items={[
                        { name: "Contact Us", url: "https://www.navagathatech.com/contact" }
                    ]}
                />
            </div>

            {/* Form Section - No Hero, Direct to Form */}
            <div className="container mx-auto px-6 max-w-6xl py-12 md:py-16">
                <Suspense fallback={
                    <div className="grid lg:grid-cols-12 gap-10">
                        <div className="lg:col-span-4 h-[400px]" />
                        <div className="lg:col-span-8">
                            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-10 animate-pulse space-y-6">
                                <div className="h-6 bg-gray-100 rounded w-1/3" />
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="h-12 bg-gray-100 rounded-xl" />
                                    <div className="h-12 bg-gray-100 rounded-xl" />
                                </div>
                                <div className="h-12 bg-gray-100 rounded-xl" />
                                <div className="h-28 bg-gray-100 rounded-2xl" />
                            </div>
                        </div>
                    </div>
                }>
                    <ContactForm />
                </Suspense>
            </div>

            <Footer />
        </main>
    );
}