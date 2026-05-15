import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IoT Solution Studio | Practical IoT Planning",
  description:
    "Turn practical IoT use cases into solution plans with component guidance, build steps, learning outcomes, dashboards, and visual system diagrams."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
