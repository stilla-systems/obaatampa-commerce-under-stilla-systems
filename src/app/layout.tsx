import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Micko-Graco Commerce | Retail Operations",
  description: "A connected retail operations workspace for Micko-Graco Enterprise, powered by Stilla Systems."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
