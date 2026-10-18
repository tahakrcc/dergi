import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rölatif Dergi",
  description: "Marmara Üniversitesi İnsan ve Toplum Bilimleri Fakültesi disiplinlerarası öğrenci dergisi.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}</body></html>;
}
