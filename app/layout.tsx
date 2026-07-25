import type { Metadata } from "next";
import { Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import { ProgressProvider } from "@/components/ProgressProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/**
 * Problem statements are set in a serif face: it is the register of a textbook,
 * and it separates the mathematics being studied from the app chrome around it.
 * KaTeX's own Computer Modern sits comfortably alongside it.
 */
const serifText = Source_Serif_4({
  variable: "--font-serif-text",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BigBrain",
  description:
    "Ten problems a day for a hundred days — mathematics, physics, electrical engineering.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${serifText.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background font-sans text-foreground">
        <ProgressProvider>{children}</ProgressProvider>
      </body>
    </html>
  );
}
