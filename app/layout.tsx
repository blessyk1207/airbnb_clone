import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Airbnb",
  description: "Airbnb clone",
};


export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">

        <nav className="flex items-center justify-between border-b px-6 py-4">
          <Link href="/" className="text-xl font-bold text-rose-500">
            Airbnb
          </Link>

          <div className="flex gap-6 text-sm font-medium">
            <Link href="/ai-search">AI Search</Link>
            <Link href="/host/dashboard">Become a host</Link>
            <Link href="/bookings">My trips</Link>
          </div>
        </nav>

        {children}

      </body>
    </html>
  );
}

