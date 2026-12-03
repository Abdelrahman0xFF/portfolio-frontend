import type React from "react";
import type { Metadata, Viewport } from "next";
import { Rajdhani, Share_Tech_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SiteCursor } from "@/components/site-cursor";
import { SmoothScrollProvider } from "@/components/animations/smooth-scroll-provider";
import { Preloader } from "@/components/animations/preloader";
import "@/app/globals.css";

const rajdhani = Rajdhani({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-rajdhani",
  display: "swap",
});

const shareTechMono = Share_Tech_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-mono-tech",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0a0e14",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://abdelrahmanashraf.dev"),
  title: {
    default: "Abdelrahman Ashraf | Software Engineer",
    template: "%s | Abdelrahman Ashraf",
  },
  description:
    "Software Engineer from Hurghada, Egypt, specializing in modern web technologies and Computer Engineering at Helwan University.",
  icons: {
    icon: [{ url: "/favicon.png" }],
    shortcut: "/favicon.png",
    apple: "/3atef.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Abdelrahman Ashraf",
    url: "https://abdelrahmanashraf.dev",
    jobTitle: "Software Engineer",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Hurghada",
      addressRegion: "Red Sea",
      addressCountry: "Egypt",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Faculty of Engineering, Helwan University",
      alternateName: "Helwan Engineering",
    },
    sameAs: [
      "https://github.com/Abdelrahman0xFF",
      "https://www.linkedin.com/in/abdelrahman-ashraf-fathey",
    ],
    description:
      "Software Engineer from Hurghada, Egypt. Currently studying Computer Engineering at Helwan University and specializing in building high-performance web applications.",
  };

  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${rajdhani.variable} ${shareTechMono.variable} font-sans antialiased relative min-h-screen selection:bg-primary/25 selection:text-primary`}
        suppressHydrationWarning
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SmoothScrollProvider>
          <Preloader />
          <SiteCursor />
          {children}
          <Analytics />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
