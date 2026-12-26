import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "DocChaser",
  description:
    "Client document checklists and polite auto-chasers for bookkeeping firms. No client logins.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F4F5F6] font-sans font-normal text-[#111111]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
