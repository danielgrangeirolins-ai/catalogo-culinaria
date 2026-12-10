"use client";

import { useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { LIMITE_NOME, LIMITE_OBS, apenasDigitos, formatarPreco, formatarTelefone } from "@/lib/formato";
import { LOJA } from "@/lib/produtos";
import type { DadosCliente } from "@/lib/pedidos";
import type { ItemCarrinho } from "./useCarrinho";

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
      <button onClick={aoVoltar} className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-grafite/70 hover:text-grafite">
        <ArrowLeft className="size-4" /> Voltar ao cardápio
      </button>

      <h1 className="font-display text-3xl font-bold">Finalizar pedido</h1>

      <div className="mt-4 flex items-center gap-3 rounded-card border border-grafite/8 bg-white p-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-botao bg-nevoa text-2xl" aria-hidden="true">
          🏪
        </span>
        <div>
          <p className="font-display text-sm font-semibold">Retirada na loja</p>
          <p className="mt-0.5 text-xs text-grafite/55">{LOJA.enderecoRetirada}</p>
        </div>
      </div>

      <div className="mt-4 rounded-card border border-grafite/8 bg-white p-4">
        <h2 className="mb-3 font-display text-base font-semibold">Resumo</h2>
        <ul className="space-y-2 text-sm">
          {itens.map((i) => (
            <li key={i.produto.id} className="flex justify-between gap-3">
              <span className="text-grafite/70">
                <span className="preco text-laranja">{i.quantidade}x</span> {i.produto.nome}
              </span>
              <span className="preco font-medium">{formatarPreco(i.produto.preco * i.quantidade)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-center justify-between border-t border-grafite/10 pt-3">
          <span className="font-semibold">Total</span>
          <span className="preco font-display text-xl">{formatarPreco(totalValor)}</span>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="nome" className="mb-1.5 block text-sm font-semibold">Nome <span className="text-laranja">*</span></label>
          <input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome" maxLength={LIMITE_NOME}
            className={`campo ${erros.nome ? "campo-erro" : ""}`} autoComplete="name" />
          {erros.nome && <p className="mt-1 text-xs font-medium text-alerta">{erros.nome}</p>}
        </div>
        <div>
          <label htmlFor="tel" className="mb-1.5 block text-sm font-semibold">Telefone (WhatsApp) <span className="text-laranja">*</span></label>
          <input id="tel" inputMode="numeric" value={formatarTelefone(telefone)}
            onChange={(e) => setTelefone(e.target.value)} placeholder="(69) 99999-9999"
            className={`campo ${erros.telefone ? "campo-erro" : ""}`} autoComplete="tel" />
          {erros.telefone && <p className="mt-1 text-xs font-medium text-alerta">{erros.telefone}</p>}
        </div>
        <div>
          <label htmlFor="obs" className="mb-1.5 flex justify-between text-sm font-semibold">
            <span>Observação <span className="font-normal text-grafite/45">(opcional)</span></span>
            <span className={`preco text-xs font-medium ${observacao.length >= LIMITE_OBS ? "text-alerta" : "text-grafite/40"}`}>
              {observacao.length}/{LIMITE_OBS}
            </span>
          </label>
          <textarea id="obs" rows={2} value={observacao} maxLength={LIMITE_OBS}
            onChange={(e) => setObservacao(e.target.value.slice(0, LIMITE_OBS))}
            placeholder="Ex.: vou retirar às 18h" className="campo resize-none" />
        </div>
      </div>

      <button onClick={confirmar} disabled={enviando} className="btn-primario mt-6 w-full py-4 text-base">
        {enviando && <Loader2 className="size-5 animate-spin" />}
        {enviando ? "Enviando..." : "Confirmar pedido de retirada"}
      </button>
      <p className="mt-2 text-center text-xs text-grafite/45">
        Depois de confirmar, você acompanha o preparo por aqui.
      </p>
    </div>
  );
}
