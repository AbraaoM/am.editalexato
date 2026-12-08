import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EditalExato",
  description: "Material feito na medida do seu edital.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-[#F5F2EB] text-[#0A0A0A] antialiased">{children}</body>
    </html>
  );
}
