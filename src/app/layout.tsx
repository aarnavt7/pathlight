import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pathlight",
  description:
    "A browser-based accessibility navigation system that helps blind and low-vision travelers move through unfamiliar public spaces with more confidence.",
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
