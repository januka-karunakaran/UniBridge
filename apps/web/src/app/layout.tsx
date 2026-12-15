import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: "UniBridge — University Learning Ecosystem",
  description:
    "Organize course resources, explore source-grounded multilingual explanations, plan assignments ethically, and connect with peer mentors.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
