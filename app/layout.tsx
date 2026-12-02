import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rölatif Dergi",
  description: "Lisans öğrencilerinin teorik bilgilerini akademik uygulama ile birleştiren sosyal ve beşeri bilimler dergisi.",
  icons: { icon: "/rolatif-mark.png", shortcut: "/rolatif-mark.png", apple: "/rolatif-mark.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}</body></html>;
}
