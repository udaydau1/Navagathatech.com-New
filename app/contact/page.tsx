import type { Metadata } from "next";
import { ContactPageContent } from "./ContactPageContentPremium";

export const metadata: Metadata = {
    title: "Contact Us",
    description: "Discuss a software project, subcontracting partnership or dedicated engineering requirement with Navagatha Tech.",
    keywords: [
        "Contact Navagatha Tech",
        "IT Services Contact",
        "Technology Consulting India",
        "Enterprise Solutions Contact",
        "Digital Transformation Inquiry",
        "IT Support Mumbai"
    ],
    openGraph: {
        title: "Contact Navagatha Tech | Get in Touch",
        description: "Connect with our team for IT services, digital transformation and enterprise solutions.",
        url: "https://www.navagathatech.com/contact",
    },
    alternates: {
        canonical: "/contact",
    },
};

export default function ContactPage() {
    return (
        <div className="min-h-screen bg-white text-[#1A1A1A] font-sans">
            <ContactPageContent />
        </div>
    );
}
