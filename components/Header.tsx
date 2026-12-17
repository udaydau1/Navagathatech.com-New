"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowRight, LogOut, Shield, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

const navigation = [
    { name: "Home", href: "/" },
    {
        name: "Development",
        href: "/software-development",
        subItems: [
            { name: "SAP", href: "/software-development/sap" },
            { name: "Legacy", href: "/software-development/legacy" },
            { name: "Front end", href: "/software-development/frontend" },
            { name: "Backend", href: "/software-development/backend" },
            { name: "Database", href: "/software-development/database" },
            { name: "QA/Testing", href: "/software-development/qa-testing" },
            { name: "Procurement", href: "/software-development/procurement" },
        ],
    },
    {
        name: "Partners",
        href: "#",
        subItems: [
            { name: "Technology Partnerships", href: "/technology-partnerships" },
            { name: "Hire Consultants / Developers", href: "/hire-dedicated-developers" },
            { name: "IT Subcontracting", href: "/it-subcontracting" },
        ]
    },
    {
        name: "Services",
        href: "/services",
        subItems: [
            { name: "Implementation", href: "/services/implementation" },
            { name: "Enhancement", href: "/services/enhancement" },
            { name: "Support", href: "/services/support" },
        ],
    },
];

export function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        // Fetch session
        fetch("/api/auth/session")
            .then(res => res.json())
            .then(data => setUserEmail(data.email))
            .catch(() => { });

        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener("scroll", handleScroll);

        // Lock scroll when mobile menu is open
        if (mobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            window.removeEventListener("scroll", handleScroll);
            document.body.style.overflow = 'unset';
        };
    }, [mobileMenuOpen]);

    const handleLogout = async () => {
        try {
            const res = await fetch("/api/auth/logout", { method: "POST" });
            if (res.ok) {
                setUserEmail(null);
                setDropdownOpen(false);
                setMobileMenuOpen(false);
                router.push("/");
                router.refresh();
            }
        } catch (err) {
            console.error("Logout failed", err);
        }
    };

    const isAdmin = userEmail === "hr@navagathatech.com";

    return (
        <header
            className={cn(
                "fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-white",
                isScrolled ? "shadow-md py-2 border-b border-gray-100" : "py-4"
            )}
        >
            <div className="container mx-auto px-6 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 group relative z-[60]">
                    <div className="relative h-10 md:h-14 w-[180px] lg:w-[250px] transition-all">
                        <Image
                            src="/images/logo_navagatha.png"
                            alt="Navagatha Tech"
                            fill
                            className="object-contain object-left"
                            priority
                        />
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden lg:flex items-center gap-4 xl:gap-6">
                    {navigation.map((item) => (
                        item.subItems ? (
                            <div
                                key={item.name}
                                className="relative group"
                                onMouseEnter={() => setOpenSubmenu(item.name)}
                                onMouseLeave={() => setOpenSubmenu(current => current === item.name ? null : current)}
                            >
                                <button
                                    aria-expanded={openSubmenu === item.name}
                                    onFocus={() => setOpenSubmenu(item.name)}
                                    className="flex items-center gap-1 whitespace-nowrap text-sm font-medium text-gray-600 hover:text-primary transition-colors py-2"
                                >
                                    {item.name}
                                    <ChevronDown size={14} className={cn("transition-transform", openSubmenu === item.name && "rotate-180")} />
                                </button>
                                <AnimatePresence>
                                    {openSubmenu === item.name && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="absolute left-0 top-full pt-1 w-72 z-50"
                                        >
                                            <div className="bg-background-alt rounded-xl shadow-xl border border-gray-100 py-2 max-h-[75vh] overflow-y-auto">
                                                {item.subItems.map((sub) => (
                                                    <Link
                                                        key={sub.name}
                                                        href={sub.href}
                                                        className={cn("block px-4 text-sm font-medium text-gray-600 hover:text-primary hover:bg-gray-50 transition-all", item.name === "Development" ? "py-1.5" : "py-2.5")}
                                                        onClick={() => setOpenSubmenu(null)}
                                                    >
                                                        {sub.name}
                                                    </Link>
                                                ))}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <Link
                                key={item.name}
                                href={item.href}
                                className="whitespace-nowrap text-sm font-medium text-gray-600 hover:text-primary transition-colors relative after:content-[''] after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-secondary after:transition-all hover:after:w-full"
                            >
                                {item.name}
                            </Link>
                        )
                    ))}

                    {userEmail ? (
                        <div className="relative">
                            <button
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                                className="flex items-center gap-2 text-sm font-bold text-primary px-4 py-2 bg-gray-50 border border-gray-200 rounded-full hover:bg-secondary hover:text-primary transition-all transition-colors"
                            >
                                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                {isAdmin ? "Admin Panel" : userEmail.split("@")[0]}
                            </button>

                            <AnimatePresence>
                                {dropdownOpen && (
                                    <>
                                        <div
                                            className="fixed inset-0 z-10"
                                            onClick={() => setDropdownOpen(false)}
                                        />
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="absolute right-0 mt-3 w-48 bg-background-alt rounded-2xl shadow-xl shadow-black/10 border border-gray-100 py-2 z-20"
                                        >
                                            <div className="px-4 py-3 border-b border-gray-50 mb-1">
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Signed in as</p>
                                                <p className="text-xs font-bold text-primary truncate">{userEmail}</p>
                                            </div>

                                            {isAdmin && (
                                                <Link
                                                    href="/admin"
                                                    onClick={() => setDropdownOpen(false)}
                                                    className="w-full text-left px-4 py-2.5 text-sm font-semibold text-primary hover:bg-primary/5 flex items-center gap-2 transition-colors"
                                                >
                                                    <Shield size={16} className="text-[#D4AF37]" />
                                                    Admin Console
                                                </Link>
                                            )}

                                            <button
                                                onClick={handleLogout}
                                                className="w-full text-left px-4 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-50 flex items-center gap-2 transition-colors"
                                            >
                                                <LogOut size={16} />
                                                Sign out
                                            </button>
                                        </motion.div>
                                    </>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : null}

                </nav>

                {/* Mobile Menu Button */}
                <button
                    className="lg:hidden p-2 text-primary relative z-[60] hover:bg-primary/5 rounded-lg transition-colors"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={mobileMenuOpen}
                >
                    {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
                </button>
            </div>

            {/* Premium Mobile Menu Drawer */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: "100%" }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed inset-0 z-50 bg-white lg:hidden pt-24 pb-10 px-6 flex flex-col min-h-dvh overflow-y-auto"
                    >
                        <div className="flex flex-col gap-2 mt-8">
                            {navigation.map((item, idx) => (
                                <motion.div
                                    key={item.name}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.1 + idx * 0.05 }}
                                >
                                    {item.subItems ? (
                                        <div className="flex flex-col">
                                            <div
                                                className="text-[26px] font-medium text-primary py-3 block border-b border-gray-100 flex items-center justify-between group"
                                                onClick={() => setOpenSubmenu(openSubmenu === item.name ? null : item.name)}
                                            >
                                                {item.name}
                                                <ChevronDown size={24} className={cn("text-secondary transition-transform", openSubmenu === item.name && "rotate-180")} />
                                            </div>
                                            <AnimatePresence>
                                                {openSubmenu === item.name && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: "auto" }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        className="overflow-hidden bg-gray-50/50 rounded-xl"
                                                    >
                                                        {item.subItems.map((sub) => (
                                                            <Link
                                                                key={sub.name}
                                                                href={sub.href}
                                                                className={cn("text-base font-medium text-primary/75 px-4 block flex items-center justify-between group pl-8 border-b border-gray-100/70", item.name === "Development" ? "py-2" : "py-3")}
                                                                onClick={() => {
                                                                    setMobileMenuOpen(false);
                                                                    setOpenSubmenu(null);
                                                                }}
                                                            >
                                                                {sub.name}
                                                                <ArrowRight size={18} className="text-secondary opacity-0 group-hover:opacity-100 transition-opacity" />
                                                            </Link>
                                                        ))}
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    ) : (
                                        <Link
                                            href={item.href}
                                            className="text-[26px] font-medium text-primary py-3 block border-b border-gray-100 flex items-center justify-between group"
                                            onClick={() => setMobileMenuOpen(false)}
                                        >
                                            {item.name}
                                            <ArrowRight size={20} className="text-secondary opacity-50 group-hover:opacity-100 transition-opacity" />
                                        </Link>
                                    )}
                                </motion.div>
                            ))}

                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 + navigation.length * 0.05 }}
                            >
                                {userEmail ? (
                                    <div className="space-y-2">
                                        <Link
                                            href={isAdmin ? "/admin" : "#"}
                                            className="text-[26px] font-medium text-primary py-3 block border-b border-gray-100 flex items-center justify-between group"
                                            onClick={() => setMobileMenuOpen(false)}
                                        >
                                            {isAdmin ? "Admin Dashboard" : "My Account"}
                                            <ArrowRight size={24} className="text-[#D4AF37] opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </Link>
                                        <button
                                            onClick={handleLogout}
                                            className="text-[26px] font-medium text-red-500 py-3 block border-b border-gray-100 w-full text-left flex items-center justify-between group"
                                        >
                                            Sign out
                                            <LogOut size={24} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </button>
                                    </div>
                                ) : (
                                    <Link
                                        href="/login"
                                        className="text-[26px] font-medium text-primary py-3 block border-b border-gray-100 flex items-center justify-between group"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        Employee Login
                                        <ArrowRight size={24} className="text-[#D4AF37] opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </Link>
                                )}
                            </motion.div>
                        </div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="mt-auto"
                        >
                            <Link
                                href="/contact"
                                className="ml-auto w-fit px-6 py-3 bg-white text-primary border border-gray-200 text-sm font-semibold rounded-full flex items-center justify-center gap-2 shadow-lg shadow-primary/10"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Contact Us <ArrowRight size={20} />
                            </Link>

                            <div className="mt-8 text-center text-gray-400 text-sm">
                                <p>&copy; 2026 Navagatha Tech Pvt. Ltd.</p>
                                <p>Andheri (W), Mumbai</p>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
