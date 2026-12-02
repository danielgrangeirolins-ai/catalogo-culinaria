"use client";

import { useState } from "react";
import { ArrowLeft, Loader2, Store } from "lucide-react";
import { apenasDigitos, formatarPreco, formatarTelefone } from "@/lib/formato";
import { LOJA } from "@/lib/produtos";
import type { DadosCliente } from "@/lib/pedidos";
import type { ItemCarrinho } from "./useCarrinho";

/** Tela de finalização: nome + telefone (obrigatórios) para pedido de RETIRADA. */
export function Checkout({
  itens,
  totalValor,
  enviando,
  aoVoltar,
  aoConfirmar,
}: {
  itens: ItemCarrinho[];
  totalValor: number;
  enviando: boolean;
  aoVoltar: () => void;
  aoConfirmar: (dados: DadosCliente) => void;
}) {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [observacao, setObservacao] = useState("");
  const [erros, setErros] = useState<{ nome?: string; telefone?: string }>({});

  function confirmar() {
    const novos: typeof erros = {};
    if (nome.trim().length < 2) novos.nome = "Informe seu nome.";
    if (apenasDigitos(telefone).length < 10) novos.telefone = "Informe um telefone válido com DDD.";
    setErros(novos);
    if (Object.keys(novos).length > 0) return;

    aoConfirmar({ nome: nome.trim(), telefone: apenasDigitos(telefone), observacao: observacao.trim() || undefined });
  }

  return (
    <div className="mx-auto max-w-lg px-5 py-6 animar-sobe">
      <button onClick={aoVoltar} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-verde-700">
        <ArrowLeft className="size-4" /> Voltar ao cardápio
      </button>

      <div className="rounded-2xl border border-dourado-500/30 bg-verde-800/5 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-verde-800">
          <Store className="size-4" /> Pedido para <strong>retirada na loja</strong>
        </p>
        <p className="mt-1 text-xs text-black/55">{LOJA.enderecoRetirada}</p>
      </div>

      {/* Resumo */}
      <div className="mt-5 rounded-2xl border border-black/5 bg-white p-4">
        <h2 className="mb-3 text-sm font-bold text-verde-900">Resumo</h2>
        <ul className="space-y-2 text-sm">
          {itens.map((i) => (
            <li key={i.produto.id} className="flex justify-between gap-3">
              <span className="text-black/70">{i.quantidade}x {i.produto.nome}</span>
              <span className="font-medium">{formatarPreco(i.produto.preco * i.quantidade)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-black/10 pt-3">
          <span className="font-semibold">Total</span>
          <span className="font-serif text-lg font-bold text-verde-800">{formatarPreco(totalValor)}</span>
        </div>
      </div>

      {/* Dados do cliente */}
      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="nome" className="mb-1 block text-sm font-semibold text-verde-900">Nome *</label>
          <input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome"
            className={`campo ${erros.nome ? "campo-erro" : ""}`} autoComplete="name" />
          {erros.nome && <p className="mt-1 text-xs text-vermelho-600">{erros.nome}</p>}
        </div>
        <div>
          <label htmlFor="tel" className="mb-1 block text-sm font-semibold text-verde-900">Telefone (WhatsApp) *</label>
          <input id="tel" inputMode="numeric" value={formatarTelefone(telefone)}
            onChange={(e) => setTelefone(e.target.value)} placeholder="(69) 99999-9999"
            className={`campo ${erros.telefone ? "campo-erro" : ""}`} autoComplete="tel" />
          {erros.telefone && <p className="mt-1 text-xs text-vermelho-600">{erros.telefone}</p>}
        </div>
        <div>
          <label htmlFor="obs" className="mb-1 block text-sm font-semibold text-verde-900">Observação (opcional)</label>
          <textarea id="obs" rows={2} value={observacao} onChange={(e) => setObservacao(e.target.value)}
            placeholder="Ex.: horário que vou retirar" className="campo resize-none" />
        </div>
      </div>

      <button onClick={confirmar} disabled={enviando} className="btn-ouro mt-6 w-full py-4 text-base">
        {enviando ? <Loader2 className="size-5 animate-spin" /> : null}
        {enviando ? "Enviando..." : "Confirmar pedido de retirada"}
      </button>
      <p className="mt-2 text-center text-xs text-black/45">
        Ao confirmar, você poderá acompanhar o preparo e avisar a loja pelo WhatsApp.
      </p>
    </div>
  );
}
