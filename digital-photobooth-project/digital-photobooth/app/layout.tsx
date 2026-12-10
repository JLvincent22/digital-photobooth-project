import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Booth Day — Digital Photobooth",
  description: "Capture moments, create photostrips, and share them with a private QR gallery."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
