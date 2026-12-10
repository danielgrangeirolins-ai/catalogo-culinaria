"use client";

import { useEffect, useState } from "react";
import { Check, MessageCircle, Plus } from "lucide-react";
import { formatarPreco } from "@/lib/formato";
import { LOJA } from "@/lib/produtos";
import { ETAPAS, mensagemWhatsApp, buscarPedido, type Pedido, type StatusPedido } from "@/lib/pedidos";

const ICONES = ["🧾", "👨‍🍳", "🛍️"];

export function Acompanhamento({ pedido: pedidoInicial, aoNovoPedido }: { pedido: Pedido; aoNovoPedido: () => void }) {
  const [status, setStatus] = useState<StatusPedido>(pedidoInicial.status);

  useEffect(() => {
    const atualizar = () => {
      const atual = buscarPedido(pedidoInicial.id);
      if (atual) setStatus(atual.status);
    };
    atualizar();
    const t = setInterval(atualizar, 3000);
    return () => clearInterval(t);
  }, [pedidoInicial.id]);

  const retirado = status === "retirado";
  const indiceAtual = retirado ? ETAPAS.length : ETAPAS.findIndex((e) => e.id === status);
  const linkWhats = `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(mensagemWhatsApp({ ...pedidoInicial, status }))}`;

  return (
    <div className="mx-auto max-w-lg px-5 py-6 animar-sobe">
      <div className="padrao-pontos overflow-hidden rounded-card p-6 text-center text-white">
        <span className="badge bg-sucesso text-white">
          <Check className="size-3" /> Pedido confirmado
        </span>
        <p className="mt-3 font-display text-4xl font-extrabold tracking-wider text-mostarda">{pedidoInicial.id}</p>
        <p className="mt-1 text-xs text-white/65">Mostre este código na retirada</p>
      </div>

      <div className="mt-5 rounded-card border border-grafite/8 bg-white p-5">
        <h2 className="font-display text-lg font-semibold">
          {retirado ? "Pedido retirado. Bom apetite!" : "Acompanhe seu pedido"}
        </h2>
        <ol className="mt-4">
          {ETAPAS.map((etapa, i) => {
            const feito = i < indiceAtual;
            const atual = i === indiceAtual;
            return (
              <li key={etapa.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span
                    aria-hidden="true"
                    className={`relative flex size-12 items-center justify-center rounded-botao border text-2xl transition ${
                      atual ? "border-grafite/20 bg-white shadow-md shadow-grafite/10" : "border-transparent bg-nevoa"
                    } ${feito || atual ? "" : "opacity-40 grayscale"}`}
                  >
                    {ICONES[i]}
                    {feito && (
                      <span className="absolute -right-1.5 -bottom-1.5 flex size-5 items-center justify-center rounded-full border-2 border-white bg-sucesso text-white">
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                    )}
                  </span>
                  {i < ETAPAS.length - 1 && <span className={`my-1 w-0.5 flex-1 rounded ${feito ? "bg-sucesso" : "bg-grafite/10"}`} />}
                </div>
                <div className={`pt-2 pb-6 ${feito || atual ? "" : "opacity-50"}`}>
                  <p className="font-display text-sm font-semibold">
                    {etapa.nome}
                    {atual && <span className="badge ml-2 bg-mostarda/25 align-middle text-grafite">Agora</span>}
                  </p>
                  <p className="text-xs text-grafite/55">{etapa.descricao}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-4 rounded-card border border-grafite/8 bg-white p-5">
        <h2 className="mb-3 font-display text-base font-semibold">Itens</h2>
        <ul className="space-y-1.5 text-sm">
          {pedidoInicial.itens.map((i) => (
            <li key={i.produtoId} className="flex justify-between gap-3">
              <span className="text-grafite/70">
                <span className="preco text-laranja">{i.quantidade}x</span> {i.nome}
              </span>
              <span className="preco font-medium">{formatarPreco(i.subtotal)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-center justify-between border-t border-grafite/10 pt-3">
          <span className="font-semibold">Total</span>
          <span className="preco font-display text-xl">{formatarPreco(pedidoInicial.total)}</span>
        </div>
      </div>

      <a href={linkWhats} target="_blank" rel="noopener noreferrer" className="btn-sucesso mt-5 w-full py-3.5">
        <MessageCircle className="size-5" /> Avisar a loja no WhatsApp
      </a>
      <button onClick={aoNovoPedido} className="btn-secundario mt-2 w-full">
        <Plus className="size-4" /> Fazer outro pedido
      </button>
    </div>
  );
}
