import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RailSaathi — Less uncertainty. Better travel decisions.",
  description:
    "A bilingual English and Hindi WhatsApp decision assistant prototype for Indian railway passengers with waitlisted and RAC tickets.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-[#fef3c7] selection:text-[#123524]">
        {children}
      </body>
    </html>
  );
}
