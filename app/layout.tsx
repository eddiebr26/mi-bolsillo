import type { Metadata } from "next";

import { AuthProvider } from "@/components/auth/AuthProvider";
import { PWARegister } from "@/components/PWARegister";
import { GlobalHeader } from "@/components/layout/GlobalHeader";
import { AssistantFloatingButton } from "@/app/assistant/AssistantFloatingButton";

import { DataProvider } from "@/providers/DataProvider";
import { PlanProvider } from "@/providers/PlanProvider";

import "./globals.css";

export const metadata: Metadata = {
  title: "Mi Bolsillo",
  description: "Tu asistente financiero inteligente",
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
          <PlanProvider>
            <DataProvider>
              <PWARegister />

              <GlobalHeader />

              {children}

              <AssistantFloatingButton />
            </DataProvider>
          </PlanProvider>
        </AuthProvider>
      </body>
    </html>
  );
}