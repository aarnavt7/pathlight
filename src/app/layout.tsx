import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pathlight",
  description:
    "A browser-based TSA and airport accessibility navigation digital twin for blind and low-vision travelers.",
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
