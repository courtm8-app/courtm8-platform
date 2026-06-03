import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Courtm8",
  description: "Live court availability for schools",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
