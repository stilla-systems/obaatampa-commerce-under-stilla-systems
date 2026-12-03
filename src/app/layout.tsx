import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Obaatampa Commerce | Retail Operations",
  description: "A clear, connected workspace for Obaatampa Cosmetics retail operations."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
