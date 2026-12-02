import type { Metadata } from "next";
import "./globals.css";
import { TopBar } from "@/components/TopBar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "W2S — InfoSec Underground",
  description: "Community-driven information security research, reversing and anonymity.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen font-sans text-text antialiased">
        <TopBar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
