import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Bodoni_Moda, Manrope } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const bodoni = Bodoni_Moda({ subsets: ["latin"], weight: "600", variable: "--font-bodoni", display: "swap" });
const manrope = Manrope({ subsets: ["cyrillic", "latin"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  title: { default: "GRSshop — брендовые вещи", template: "%s — GRSshop" },
  description: "Маркетплейс брендовой одежды, обуви, сумок и аксессуаров",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className={`${bodoni.variable} ${manrope.variable}`}>
      <body>
        <SiteHeader />
        <div className="min-h-[60vh]">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
