/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatarPreco } from "@/lib/formato";
import type { ItemCarrinho } from "./useCarrinho";

export function Carrinho({
  aberto,
  itens,
  totalValor,
  aoFechar,
  onMais,
  onMenos,
  onRemover,
  aoFinalizar,
}: {
  aberto: boolean;
  itens: ItemCarrinho[];
  totalValor: number;
  aoFechar: () => void;
  onMais: (id: string) => void;
  onMenos: (id: string) => void;
  onRemover: (id: string) => void;
  aoFinalizar: () => void;
}) {
  useEffect(() => {
    if (!aberto) return;
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && aoFechar();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [aberto, aoFechar]);

  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-grafite/60 backdrop-blur-[2px]" onClick={aoFechar}>
      <aside
        role="dialog"
        aria-label="Carrinho"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col bg-nevoa shadow-2xl animar-gaveta"
      >
        <div className="flex items-center justify-between bg-grafite px-5 py-4 text-white">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold">
            <ShoppingBag className="size-5 text-laranja" /> Seu pedido
          </h2>
          <button onClick={aoFechar} aria-label="Fechar" className="rounded-botao p-1.5 hover:bg-white/10">
            <X className="size-5" />
          </button>
        </div>

        {itens.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center text-grafite/50">
            <ShoppingBag className="size-10 text-grafite/20" />
            <p className="text-sm">Seu carrinho está vazio.<br />Escolha seus croquetes.</p>
          </div>
        ) : (
          <ul className="flex-1 space-y-2 overflow-y-auto p-4">
            {itens.map(({ produto, quantidade }) => (
              <li key={produto.id} className="flex gap-3 rounded-card border border-grafite/8 bg-white p-3">
                <img src={produto.imagem} alt="" className="size-16 shrink-0 rounded-botao object-cover" />
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display text-sm leading-snug font-semibold">{produto.nome}</p>
                    <button onClick={() => onRemover(produto.id)} aria-label="Remover" className="text-grafite/30 hover:text-alerta">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <div className="flex items-center gap-1 rounded-botao bg-nevoa p-0.5">
                      <button onClick={() => onMenos(produto.id)} aria-label="Diminuir" className="rounded-[9px] p-1.5 hover:bg-white">
                        <Minus className="size-3.5" />
                      </button>
                      <span className="preco min-w-6 text-center text-sm">{quantidade}</span>
                      <button onClick={() => onMais(produto.id)} aria-label="Aumentar" className="rounded-[9px] bg-laranja p-1.5 text-grafite">
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                    <span className="preco">{formatarPreco(produto.preco * quantidade)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        {itens.length > 0 && (
          <div className="space-y-3 border-t border-grafite/10 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-grafite/60">Total</span>
              <span className="preco font-display text-2xl">{formatarPreco(totalValor)}</span>
            </div>
            <button onClick={aoFinalizar} className="btn-primario w-full py-3.5 text-base">
              Finalizar pedido
            </button>
            <button onClick={aoFechar} className="btn-secundario w-full">
              Continuar escolhendo
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
