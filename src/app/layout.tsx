import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteHeader, SiteFooter } from "@/components/site-shell";
import AppShell from "@/components/app-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "MedAtlas — Pass Medical Exams with One Powerful Study Tool",
  description: "AI-authored high-yield short notes, detailed notes, clinical cases and exam-focused MCQs for USMLE, PLAB/MLA, AMC, NEET PG, MRCP and medical students worldwide.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        <AppShell>
          <SiteHeader />
          <main className="min-h-[60vh]">{children}</main>
          <SiteFooter />
        </AppShell>
      </body>
    </html>
  );
}
