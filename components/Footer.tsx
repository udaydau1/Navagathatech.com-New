import Link from "next/link";
import Image from "next/image";

export function Footer() {
    return (
        <footer className="bg-white text-primary py-12 md:py-16 border-t border-gray-200">
            <div className="container mx-auto px-6">
                <div className="grid md:grid-cols-4 gap-12 mb-12">
                    <div className="flex flex-col gap-6">
                        <div className="relative h-14 w-full">
                            <Image
                                src="/images/logo_navagatha.png"
                                alt="Navagatha Tech"
                                fill
                                className="object-contain object-left"
                            />
                        </div>
                        <p className="text-gray-600 text-sm leading-relaxed max-w-xs">
                            Software development and engineering delivery support for businesses and technology partners.
                        </p>
                    </div>

                    <div className="flex flex-col gap-6">
                        <h3 className="text-lg font-semibold text-secondary">Company</h3>
                        <ul className="space-y-3 text-sm text-gray-600">
                            <li><Link href="/#about" className="hover:text-primary transition-colors">About Us</Link></li>
                            <li><Link href="/services" className="hover:text-primary transition-colors">Services</Link></li>
                            <li><Link href="/expertise" className="hover:text-primary transition-colors">Technology Areas</Link></li>
                            <li><Link href="/software-development" className="hover:text-primary transition-colors">Software Development</Link></li>
                            <li><Link href="/careers" className="hover:text-primary transition-colors">Careers</Link></li>
                            <li><Link href="/login" className="hover:text-primary transition-colors">Employee Login</Link></li>
                        </ul>
                    </div>

                    <div className="flex flex-col gap-6">
                        <h3 className="text-lg font-semibold text-secondary">Capabilities</h3>
                        <ul className="space-y-3 text-sm text-gray-600">
                            <li><Link href="/software-development" className="hover:text-primary transition-colors">Software Development</Link></li>
                            <li><Link href="/it-subcontracting" className="hover:text-primary transition-colors">IT Subcontracting</Link></li>
                            <li><Link href="/technology-partnerships" className="hover:text-primary transition-colors">Technology Partnerships</Link></li>
                            <li><Link href="/hire-dedicated-developers" className="hover:text-primary transition-colors">Dedicated Developers</Link></li>
                            <li><Link href="/services" className="hover:text-primary transition-colors">All Services</Link></li>
                        </ul>
                    </div>

                    <div className="flex flex-col gap-6">
                        <h3 className="text-lg font-semibold text-secondary">Contact</h3>
                        <ul className="space-y-3 text-sm text-gray-600">
                            <li>
                                <p className="font-medium text-primary mb-1">Office Address:</p>
                                <p className="text-xs leading-relaxed opacity-80">
                                    Office 112, A wing, Crystal Plaza, New Link Rd, <br />
                                    Andheri (W), Mumbai 400053, India
                                </p>
                            </li>
                            <li><Link href="/contact" className="hover:text-primary transition-colors font-medium">Contact Us Form</Link></li>
                            <li><a href="tel:+912245705334" className="hover:text-primary transition-colors font-medium">+91 22 45705334</a></li>
                            <li><a href="mailto:info@navagathatech.com" className="hover:text-primary transition-colors font-medium">info@navagathatech.com</a></li>
                        </ul>
                    </div>
                </div>

                <div className="pt-8 border-t border-gray-200 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
                    <p>&copy; {new Date().getFullYear()} Navagatha Tech Pvt. Ltd. All rights reserved.</p>
                    <div className="flex gap-4">
                        <Link href="/privacy-policy" className="hover:text-primary">Privacy Notice</Link>
                        <Link href="/terms-of-use" className="hover:text-primary">Website Terms</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
