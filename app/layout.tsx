import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Training Assessor Report Generator",
  description: "Generate Team Leader reports and competency assessment records.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
