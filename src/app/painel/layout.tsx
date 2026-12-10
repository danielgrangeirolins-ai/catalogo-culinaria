import type { Metadata } from "next";
import { exigirSessao } from "@/lib/protegerPagina";

export const metadata: Metadata = { title: "Dashboard · Equipe", robots: { index: false, follow: false } };

export default async function LayoutPainel({ children }: { children: React.ReactNode }) {
  await exigirSessao("/painel");
  return children;
}
