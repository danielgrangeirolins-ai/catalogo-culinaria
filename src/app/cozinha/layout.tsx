import type { Metadata } from "next";
import { exigirSessao } from "@/lib/protegerPagina";

export const metadata: Metadata = { title: "Cozinha · Equipe", robots: { index: false, follow: false } };

export default async function LayoutCozinha({ children }: { children: React.ReactNode }) {
  await exigirSessao("/cozinha");
  return children;
}
