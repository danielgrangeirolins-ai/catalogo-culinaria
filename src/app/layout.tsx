import type { Metadata, Viewport } from "next";
import { LOJA } from "@/lib/produtos";
import "./globals.css";

export const metadata: Metadata = {
  title: `${LOJA.nome} — Cardápio e pedidos`,
  description: "Croquetes congelados para fritar. Peça pelo celular e retire na loja.",
};

export const viewport: Viewport = {
  themeColor: "#103626",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
