import type { Metadata } from "next";
import "./globals.css";

import { AuthProvider } from "@/components/auth/AuthProvider";
import { DataProvider } from "@/providers/DataProvider";
import { PWARegister } from "@/components/PWARegister";

export const metadata: Metadata = {
  title: "Mi Bolsillo",
  description: "Finanzas personales inteligentes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>
          <DataProvider>
            <PWARegister />
            {children}
          </DataProvider>
        </AuthProvider>
      </body>
    </html>
  );
}