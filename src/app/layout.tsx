import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import { LOJA } from "@/lib/produtos";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${LOJA.nome} · Cardápio digital TôBROCADO`,
  description: "Croquetes congelados para fritar. Peça pelo celular e retire na loja.",
};

export const viewport: Viewport = {
  themeColor: "#1D1B2B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${poppins.variable}`}>
      <body>{children}</body>
    </html>
  );
}
