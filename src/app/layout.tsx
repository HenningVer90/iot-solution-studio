import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IoT Solution Studio | Energy IoT Planning",
  description:
    "Turn energy-usage problems into practical IoT solution plans with component guidance, build steps, learning outcomes, and visual system diagrams."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
