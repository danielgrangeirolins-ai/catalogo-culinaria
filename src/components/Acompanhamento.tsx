"use client";

import { useEffect, useState } from "react";
import { Check, CircleDot, Clock, MessageCircle, Plus } from "lucide-react";
import { formatarPreco } from "@/lib/formato";
import { LOJA } from "@/lib/produtos";
import { ETAPAS, mensagemWhatsApp, statusSimulado, type Pedido, type StatusPedido } from "@/lib/pedidos";

/**
 * Tela de acompanhamento do pedido: mostra o código e o andamento (recebido →
 * preparando → pronto). Hoje o status é SIMULADO pelo tempo; depois vem da API.
 */
export function Acompanhamento({ pedido, aoNovoPedido }: { pedido: Pedido; aoNovoPedido: () => void }) {
  const [status, setStatus] = useState<StatusPedido>(pedido.status);

  // Atualiza o andamento a cada 3s (simulação). Com a API, isto vira um fetch.
  useEffect(() => {
    const atualizar = () => setStatus(statusSimulado(pedido));
    atualizar();
    const t = setInterval(atualizar, 3000);
    return () => clearInterval(t);
  }, [pedido]);

  const indiceAtual = ETAPAS.findIndex((e) => e.status === status);
  const linkWhats = `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(mensagemWhatsApp({ ...pedido, status }))}`;

  return (
    <div className="mx-auto max-w-lg px-5 py-6 animar-sobe">
      <div className="rounded-2xl bg-verde-800 p-6 text-center text-creme-50">
        <p className="text-sm text-creme-100/80">Pedido confirmado 🎉</p>
        <p className="mt-1 font-serif text-3xl font-bold tracking-wider text-dourado-400">{pedido.id}</p>
        <p className="mt-1 text-xs text-creme-100/70">Mostre este código na retirada</p>
      </div>

      {/* Linha do tempo */}
      <ol className="mt-6 space-y-1">
        {ETAPAS.filter((e) => e.status !== "retirado").map((etapa, i) => {
          const feito = i < indiceAtual;
          const atual = i === indiceAtual;
          return (
            <li key={etapa.status} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span className={`flex size-8 items-center justify-center rounded-full ${
                  feito ? "bg-verde-600 text-white" : atual ? "bg-dourado-500 text-verde-900" : "bg-black/10 text-black/40"
                }`}>
                  {feito ? <Check className="size-4" /> : atual ? <CircleDot className="size-4" /> : <Clock className="size-4" />}
                </span>
                {i < 2 && <span className={`my-1 w-0.5 flex-1 ${feito ? "bg-verde-600" : "bg-black/10"}`} />}
              </div>
              <div className={`pb-5 ${atual ? "" : "opacity-70"}`}>
                <p className="text-sm font-bold text-verde-900">{etapa.titulo}</p>
                <p className="text-xs text-black/55">{etapa.descricao}</p>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Itens */}
      <div className="rounded-2xl border border-black/5 bg-white p-4">
        <h2 className="mb-2 text-sm font-bold text-verde-900">Itens</h2>
        <ul className="space-y-1.5 text-sm">
          {pedido.itens.map((i) => (
            <li key={i.produtoId} className="flex justify-between gap-3">
              <span className="text-black/70">{i.quantidade}x {i.nome}</span>
              <span className="font-medium">{formatarPreco(i.precoUnitario * i.quantidade)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-black/10 pt-3">
          <span className="font-semibold">Total</span>
          <span className="font-serif text-lg font-bold text-verde-800">{formatarPreco(pedido.total)}</span>
        </div>
      </div>

      <a href={linkWhats} target="_blank" rel="noopener noreferrer" className="btn-verde mt-5 w-full py-3.5">
        <MessageCircle className="size-5" /> Avisar a loja no WhatsApp
      </a>
      <button onClick={aoNovoPedido} className="btn-fantasma mt-2 w-full">
        <Plus className="size-4" /> Fazer outro pedido
      </button>
    </div>
  );
}
