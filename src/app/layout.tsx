import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScaleContab Gestão",
  description: "Sistema comercial para escritórios contábeis",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
