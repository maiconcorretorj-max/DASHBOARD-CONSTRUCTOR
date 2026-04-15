import type { Metadata } from "next";
import { Manrope, Sora } from "next/font/google";
import { QueryProvider } from "@/components/providers/query-provider";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
});

const sora = Sora({
  variable: "--font-display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dashboard AI SaaS",
  description: "SaaS multi-tenant para criar e alimentar dashboards por conversa.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${manrope.variable} ${sora.variable} h-full antialiased`}>
      <body className="min-h-full bg-[var(--bg-app)] text-[var(--ink-900)]">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
