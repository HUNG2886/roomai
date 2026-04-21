import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://roomai.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "RoomAI — Transform your room with AI in seconds",
    template: "%s · RoomAI",
  },
  description:
    "Upload a photo of your room and let AI redesign it in modern, minimalist, Japanese, or luxury style — in seconds.",
  applicationName: "RoomAI",
  keywords: [
    "AI interior design",
    "room redesign",
    "virtual staging",
    "AI room makeover",
    "interior decor AI",
  ],
  authors: [{ name: "RoomAI" }],
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "RoomAI",
    title: "RoomAI — Transform your room with AI in seconds",
    description:
      "AI interior redesign. Keep the room, change the vibe. Modern, minimalist, Japanese, luxury.",
  },
  twitter: {
    card: "summary_large_image",
    title: "RoomAI — Transform your room with AI",
    description:
      "AI interior redesign. Keep the room, change the vibe — in seconds.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} min-h-screen font-sans`}>
        <ThemeProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "rgb(15 23 42)",
                color: "white",
                border: "1px solid rgb(51 65 85)",
              },
              success: { iconTheme: { primary: "#22c55e", secondary: "white" } },
              error: { iconTheme: { primary: "#ef4444", secondary: "white" } },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
