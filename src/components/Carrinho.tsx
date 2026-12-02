/* eslint-disable @next/next/no-img-element */
"use client";

import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatarPreco } from "@/lib/formato";
import type { ItemCarrinho } from "./useCarrinho";

/** Gaveta do carrinho (abre pela direita). Lista os itens e leva ao checkout. */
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
  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={aoFechar}>
      <aside
        role="dialog"
        aria-label="Carrinho"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col bg-creme-50 shadow-2xl animar-sobe"
      >
        <div className="flex items-center justify-between bg-verde-800 px-5 py-4 text-creme-50">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <ShoppingBag className="size-5 text-dourado-400" /> Seu pedido
          </h2>
          <button onClick={aoFechar} aria-label="Fechar" className="rounded-lg p-1 hover:bg-white/10">
            <X className="size-5" />
          </button>
        </div>

        {itens.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center text-black/50">
            <ShoppingBag className="size-10 text-black/20" />
            <p className="text-sm">Seu carrinho está vazio.<br />Escolha seus croquetes 😋</p>
          </div>
        ) : (
          <ul className="flex-1 divide-y divide-black/5 overflow-y-auto">
            {itens.map(({ produto, quantidade }) => (
              <li key={produto.id} className="flex gap-3 p-4">
                <img src={produto.imagem} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm leading-snug font-semibold text-verde-900">{produto.nome}</p>
                    <button onClick={() => onRemover(produto.id)} aria-label="Remover" className="text-black/30 hover:text-vermelho-600">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <div className="flex items-center gap-1 rounded-lg border border-black/10 bg-white">
                      <button onClick={() => onMenos(produto.id)} aria-label="Diminuir" className="p-1.5 text-verde-800">
                        <Minus className="size-4" />
                      </button>
                      <span className="min-w-6 text-center text-sm font-bold">{quantidade}</span>
                      <button onClick={() => onMais(produto.id)} aria-label="Aumentar" className="p-1.5 text-verde-800">
                        <Plus className="size-4" />
                      </button>
                    </div>
                    <span className="font-serif font-bold text-verde-800">{formatarPreco(produto.preco * quantidade)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        {itens.length > 0 && (
          <div className="space-y-3 border-t border-black/10 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-black/60">Total</span>
              <span className="font-serif text-2xl font-bold text-verde-800">{formatarPreco(totalValor)}</span>
            </div>
            <button onClick={aoFinalizar} className="btn-ouro w-full py-3.5 text-base">
              Finalizar pedido
            </button>
            <button onClick={aoFechar} className="btn-fantasma w-full">
              Continuar escolhendo
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
