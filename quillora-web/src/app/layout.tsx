/**
 * Root layout — wraps the entire QUILLORA app.
 */
import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "QUILLORA — Where Every Word Finds Its World",
  description:
    "QUILLORA is a literary social platform for readers and writers to share stories, discover books, and connect through the power of words.",
  keywords: ["reading", "writing", "books", "stories", "literary", "community"],
  openGraph: {
    title: "QUILLORA — Where Every Word Finds Its World",
    description:
      "A literary social platform for readers and writers to share stories and connect.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      style={
        {
          "--font-heading": "'Playfair Display', Georgia, serif",
          "--font-body": "'Inter', system-ui, sans-serif",
        } as React.CSSProperties
      }
    >
      <body className="bg-[#FAFAF8] text-[#1a1a2e] antialiased">
        <AuthProvider>
          <Navbar />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
