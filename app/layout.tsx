import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

import { AuthProvider } from "@/components/auth/AuthProvider";
import { PWARegister } from "@/components/PWARegister";
import { AppSidebar } from "@/components/layout/AppSidebar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mi Bolsillo",
  description: "Tu dinero, en orden. Tu vida, más tranquila.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#10B981",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-screen bg-[#07111f] text-white">
        <AuthProvider>
          <div className="flex min-h-screen">
            <AppSidebar />

            <main className="flex-1 overflow-y-auto">
              {children}
            </main>
          </div>

          <PWARegister />
        </AuthProvider>
      </body>
    </html>
  );
}