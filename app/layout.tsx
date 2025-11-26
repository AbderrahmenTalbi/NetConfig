import type React from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next"
import "./globals.css";

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "NetConfig - Network Configuration Wizard",
  description: "Generate vendor-specific network device configurations",
  keywords: ["network", "configuration", "NetConfig", "Cisco", "Huawei"],
  authors: [
    { name: "Abderrahmen Talbi", url: "https://abderrahmentalbi.online" },
  ],
  openGraph: {
    title: "NetConfig - Network Configuration Wizard",
    description: "Generate vendor-specific network device configurations",
    url: "https://yourdomain.com",
    siteName: "NetConfig",
    images: [
      {
        url: "/logo.png",
        width: 600,
        height: 600,
        alt: "NetConfig preview image",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NetConfig - Network Configuration Wizard",
    description: "Generate vendor-specific network device configurations",
    images: ["/logo.png"],
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`font-sans antialiased bg-terminal-bg text-terminal-text`}
      >
        {children}
        <Analytics />
      </body>
    </html>
  );
}
