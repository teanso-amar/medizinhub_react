import React from "react";
import {
  MapPin,
  Mail,
  Phone,
  Facebook,
  Instagram,
  Linkedin,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { fill } from "lodash";

const Footer = () => {
  return (
    <footer className="bg-[#FBFDFD] relative text-[#232323] overflow-hidden">
      <div className="absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-emerald-200/70 blur-3xl pointer-events-none" />

      {/* Bottom-left circular glow */}
      <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-emerald-200/70 blur-3xl pointer-events-none" />
      <div className="container mx-auto px-4 md:px-6 lg:px-8 relative  py-5 ">
        {/* Main Footer Content */}
        <div className="border-b-1  border-[#ccc] mb-4 " />

        <div className="py-3 px-8 relative overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]  gap-8 lg:gap-10">
            {/* Brand Section */}
            <div className="lg:col-span-1 max-w-fit">
              <div className="flex items-center gap-2 mb-2">
                <Image
                  src="/images/logo.svg"
                  alt="MedizinHub"
                  width={200}
                  height={91}
                  className="object-contain"
                  priority
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin
                    className="w-5 h-5 text-[#01a066] mt-1 shrink-0"
                    aria-hidden="true"
                  />

                  <address className="not-italic text-sm text-[#232323] leading-relaxed">
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=112+A,+Bharath+Flats,+Radha+Nagar+Main+Road,+Chromepet,+Chennai+600044"
                      target="_blank"
                      rel="noopener noreferrer"
                      className=" hover:text-[#01a066] hover:font-semibold transition-colors"
                    >
                      112 A, Ground Floor, Bharath Flats
                      <br />
                      Radha Nagar Main Road, Chromepet
                      <br />
                      Chennai – 600044
                    </a>
                  </address>
                </div>

                <div className="flex items-center text-[#232323] gap-3">
                  <Mail
                    className="w-5 h-5 text-emerald-600 shrink-0"
                    aria-hidden="true"
                  />

                  <a
                    href="mailto:support@medizinhub.com"
                    className="text-sm hover:text-[#01a066] hover:font-semibold transition-colors"
                  >
                    support@medizinhub.com
                  </a>
                </div>

                <div className="flex items-center text-[#232323] gap-3">
                  <Phone
                    className="w-5 h-5 text-emerald-600 shrink-0"
                    aria-hidden="true"
                  />

                  <a
                    href="tel:+919047660909"
                    itemProp="telephone"
                    className="text-sm hover:text-[#01a066] hover:font-semibold transition-colors"
                  >
                    +91 90476 60909
                  </a>
                </div>
              </div>

              <div className="mt-6">
                <p className="text-base text-[#063851] font-semibold mb-3">
                  Follow us On
                </p>
                <div className="flex gap-3">
                  <a
                    href="#"
                    className="w-9 h-[26px] bg-blue-600 hover:bg-blue-700 rounded flex items-center justify-center transition"
                  >
                    <Facebook className="w-5 h-5" />
                  </a>
                  <a
                    href="#"
                    className="w-9 h-[26px] bg-gradient-to-br from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded flex items-center justify-center transition"
                  >
                    <Instagram className="w-5 h-5" />
                  </a>
                  <a
                    href="#"
                    className="w-9 h-[26px] bg-black hover:bg-gray-900 rounded flex items-center justify-center transition"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                  <a
                    href="#"
                    className="w-9 h-[26px] bg-blue-700 hover:bg-blue-800 rounded flex items-center justify-center transition"
                  >
                    <Linkedin className="w-5 h-5" />
                  </a>
                </div>
              </div>
            </div>
            {/* Lab Test Links */}
            <nav aria-labelledby="lab-tests-heading min-w-fit">
              <h3
                id="lab-tests-heading"
                className="text-lg font-bold mb-4 text-[#063851]"
              >
                Lab Tests
              </h3>

              <ul className="space-y-2">
                {[
                  { label: "Full Body Tests", href: "/lab-tests/full-body" },
                  { label: "Diabetes Tests", href: "/lab-tests/diabetes" },
                  { label: "Thyroid Tests", href: "/lab-tests/thyroid" },
                  { label: "Routine Tests", href: "/lab-tests/routine" },
                  {
                    label: "Men’s Health Tests",
                    href: "/lab-tests/mens-health",
                  },
                  {
                    label: "Women’s Health Tests",
                    href: "/lab-tests/womens-health",
                  },
                  {
                    label: "Senior Citizen Tests",
                    href: "/lab-tests/senior",
                  },
                  { label: "Fever Tests", href: "/lab-tests/fever" },
                ].map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="text-sm text-[#232323] hover:text-[#01a066] hover:font-semibold transition-colors  "
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {/* Doctor Consultation Links */}
            <div>
              <h3 className="text-lg font-bold mb-4 text-[#063851]">
                Doctor Consultation
              </h3>
              <ul className="space-y-2">
                {[
                  "Doctor Home Consultation",
                  "Doctor Online Consultation",
                  "General Physician",
                  "ENT Consultation",
                  "General Surgeon",
                  "Physiotherapist",
                ].map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="text-sm text-[#232323] hover:text-[#01a066] hover:font-semibold transition-colors"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            {/* Our Policies Links */}
            <div>
              <h3 className="text-lg font-bold mb-4 text-[#063851]">
                Our Policies
              </h3>
              <ul className="space-y-2">
                {[
                  "Privacy Policy",
                  "Terms and Conditions",
                  "Editorial Policy",
                  "Return and Refund Policy",
                  "Fees and Payments Policy",
                  "Delivery Policy",
                  "FAQs",
                ].map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="text-sm text-[#232323] hover:text-emerald-400 transition"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            {/* Know Us Links */}
            <div>
              <h3 className="text-lg font-bold mb-4 text-[#063851]">Know Us</h3>
              <ul className="space-y-2">
                {["Contact Us", "Blog"].map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="text-sm text-[#232323] hover:text-emerald-400 transition"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="text-[12px] text-[#000000] font-medium mt-2">
            © {new Date().getFullYear()} Medizinhub. All rights reserved.
          </p>
        </div>

        {/* Disclaimer Section */}
        {/* border line seperator */}
        <div className="border-b-1  border-[#ccc] " />

        <div className=" flex justify-center my-2">
          <p className="text-[12px] font-extralight text-black text-center leading-relaxed">
              All medicines are dispensed in compliance with the Drugs and
              Cosmetics Act, 1940 and Drugs and Cosmetics Rules, 1945. We do not
              process requests for Schedule X and habit forming drugs.
          </p>
        </div>
        <div className="border-b-1 border-[#ccc]" />

        {/* Partners Section */}
        <div>
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row items-center mt-2  justify-center gap-8 md:gap-8">
              <div className="flex items-center gap-3">
                <div className="text-[14px] mt-1 font-semibold text-[#063851]">
                  Technology Partner
                </div>
                <div className="flex items-end justify-center gap-1 ">
                  <img
                    src="images/search/teanso.webp"
                    alt="Teanso Technologies Pvt. Ltd. logo"
                    className="h-7 w-auto object-contain"
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="border-r-1 h-7 border-[#CCCCCC] hidden md:block"></div>

              <div className="flex items-center gap-3">
                <div className="text-[14px] font-semibold mt-1 text-[#063851]">
                  Lab Partner
                </div>
                <div className="flex  gap-1  ">
                  <div>
                    <img
                      src="images/search/lab-partner-clinic.svg"
                      alt="lab-partner"
                      className="w-full h-6"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
