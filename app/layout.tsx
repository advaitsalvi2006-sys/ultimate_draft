import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Saira_Condensed } from "next/font/google";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const sairaCondensed = Saira_Condensed({
  variable: "--font-saira-condensed",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Ultimate Draft — Build the roster that ends the argument",
  description:
    "Draft fighters from Marvel, DC, Anime, Cartoons, Movies and Games. Build a dream roster, battle role by role, and settle it with numbers.",
  applicationName: "Ultimate Draft",
  keywords: [
    "character draft",
    "draft game",
    "roster builder",
    "team builder",
    "Marvel",
    "DC",
    "Anime",
    "battle simulator",
  ],
  openGraph: {
    title: "Ultimate Draft — Build the roster that ends the argument",
    description:
      "Draft fighters from six universes. Fill every role with intent, then settle the argument one stat at a time.",
    type: "website",
    siteName: "Ultimate Draft",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ultimate Draft — Build the roster that ends the argument",
    description:
      "Draft fighters from six universes. Fill every role with intent, then settle the argument one stat at a time.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#05060e",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} ${sairaCondensed.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
