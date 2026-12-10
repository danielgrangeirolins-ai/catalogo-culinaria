"use client";

import { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard, ShoppingBag, Users, DollarSign,
  Clock, CheckCircle2, Package, ChefHat,
  TrendingUp, ArrowRight, Trash2, RefreshCw, Search,
  Globe, Store,
} from "lucide-react";
import { formatarPreco } from "@/lib/formato";
import { LogoTobrocado } from "@/components/LogoTobrocado";
import { BotaoSair } from "@/components/BotaoSair";
import { formatarTelefone } from "@/lib/formato";
import {
  type Pedido, type StatusPedido, type OrigemPedido, ETAPAS,
  buscarTodosPedidos, atualizarStatus, removerPedido,
} from "@/lib/pedidos";

type Aba = "pedidos" | "clientes" | "financeiro";

const ABAS: { id: Aba; nome: string; icone: typeof ShoppingBag }[] = [
  { id: "pedidos", nome: "Pedidos", icone: ShoppingBag },
  { id: "clientes", nome: "Clientes", icone: Users },
  { id: "financeiro", nome: "Financeiro", icone: DollarSign },
];

const CORES_STATUS: Record<StatusPedido, string> = {
  recebido: "bg-mostarda/25 text-grafite",
  preparando: "bg-laranja/15 text-laranja-escuro",
  pronto: "bg-sucesso/12 text-sucesso",
  retirado: "bg-grafite/5 text-grafite/50",
};

const ICONES_STATUS: Record<StatusPedido, typeof Package> = {
  recebido: Package,
  preparando: ChefHat,
  pronto: CheckCircle2,
  retirado: CheckCircle2,
};

const PROXIMO: Record<StatusPedido, StatusPedido | null> = {
  recebido: "preparando",
  preparando: "pronto",
  pronto: "retirado",
  retirado: null,
};

const LABEL_ACAO: Record<StatusPedido, string> = {
  recebido: "Preparar",
  preparando: "Pronto",
  pronto: "Retirado",
  retirado: "",
};

type Cliente = { nome: string; telefone: string; pedidos: number; total: number; ultimo: string };

function extrairClientes(pedidos: Pedido[]): Cliente[] {
  const mapa = new Map<string, Cliente>();
  for (const p of pedidos) {
    const chave = p.cliente.telefone;
    const atual = mapa.get(chave);
    if (atual) {
      atual.pedidos++;
      atual.total += p.total;
      if (p.criadoEm > atual.ultimo) atual.ultimo = p.criadoEm;
    } else {
      mapa.set(chave, {
        nome: p.cliente.nome,
        telefone: p.cliente.telefone,
        pedidos: 1,
        total: p.total,
        ultimo: p.criadoEm,
      });
    }
  }
  return Array.from(mapa.values()).sort((a, b) => b.ultimo.localeCompare(a.ultimo));
}

function formatarData(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function tempoDesde(iso: string) {
  const min = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `${min}min`;
  if (min < 1440) return `${Math.floor(min / 60)}h`;
  return `${Math.floor(min / 1440)}d`;
}

export default function Painel() {
  const [aba, setAba] = useState<Aba>("pedidos");
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [filtroStatus, setFiltroStatus] = useState<StatusPedido | "todos">("todos");
  const [filtroOrigem, setFiltroOrigem] = useState<OrigemPedido | "todos">("todos");
  const [buscaCliente, setBuscaCliente] = useState("");

  const carregar = useCallback(() => setPedidos(buscarTodosPedidos()), []);

  useEffect(() => {
    carregar();
    const id = setInterval(carregar, 5000);
    return () => clearInterval(id);
  }, [carregar]);

  const avancar = (pedido: Pedido) => {
    const prox = PROXIMO[pedido.status];
    if (!prox) return;
    atualizarStatus(pedido.id, prox);
    carregar();
  };

  const excluir = (id: string) => {
    removerPedido(id);
    carregar();
  };

  const pedidosFiltrados = filtroStatus === "todos" ? pedidos : pedidos.filter((p) => p.status === filtroStatus);
  const clientes = extrairClientes(pedidos);
  const clientesFiltrados = buscaCliente.trim()
    ? clientes.filter((c) => c.nome.toLowerCase().includes(buscaCliente.toLowerCase()) || c.telefone.includes(buscaCliente))
    : clientes;

  const totalVendas = pedidos.filter((p) => p.status !== "retirado").reduce((s, p) => s + p.total, 0);
  const totalFinalizado = pedidos.filter((p) => p.status === "retirado").reduce((s, p) => s + p.total, 0);
  const totalGeral = pedidos.reduce((s, p) => s + p.total, 0);

  const contagem = {
    recebido: pedidos.filter((p) => p.status === "recebido").length,
    preparando: pedidos.filter((p) => p.status === "preparando").length,
    pronto: pedidos.filter((p) => p.status === "pronto").length,
    retirado: pedidos.filter((p) => p.status === "retirado").length,
  };

  return (
    <div className="min-h-screen bg-nevoa">
      {/* Header */}
      <header className="padrao-pontos text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-4">
            <LogoTobrocado tamanho="sm" subtitulo={false} />
            <span className="hidden h-8 w-px bg-white/15 sm:block" />
            <div className="hidden sm:block">
              <h1 className="flex items-center gap-2 font-display text-lg font-bold">
                <LayoutDashboard className="size-5 text-laranja" /> Dashboard
              </h1>
              <p className="text-xs text-white/55">Culinária do Portugal</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={carregar} className="flex items-center gap-2 rounded-botao bg-white/10 px-3 py-2 text-sm text-white/80 hover:bg-white/15">
              <RefreshCw className="size-4" /> Atualizar
            </button>
            <BotaoSair />
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4">
          <nav className="flex gap-1">
            {ABAS.map((a) => (
              <button
                key={a.id}
                onClick={() => setAba(a.id)}
                className={`flex items-center gap-2 border-b-[3px] px-4 py-2.5 text-sm font-semibold transition ${
                  aba === a.id ? "border-laranja text-white" : "border-transparent text-white/55 hover:text-white/85"
                }`}
              >
                <a.icone className="size-4" /> {a.nome}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-5">
        {/* ===== ABA PEDIDOS ===== */}
        {aba === "pedidos" && (
          <>
            {/* Contadores */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(["recebido", "preparando", "pronto", "retirado"] as StatusPedido[]).map((s) => {
                const Ic = ICONES_STATUS[s];
                const nome = ETAPAS.find((e) => e.id === s)?.nome ?? s;
                return (
                  <button
                    key={s}
                    onClick={() => setFiltroStatus(filtroStatus === s ? "todos" : s)}
                    className={`rounded-card border-2 p-3 text-center transition ${filtroStatus === s ? "border-laranja bg-laranja/8" : "border-grafite/10 bg-white"}`}
                  >
                    <Ic className={`mx-auto size-5 ${filtroStatus === s ? "text-laranja" : "text-grafite/45"}`} />
                    <p className="mt-1 text-xl font-bold text-grafite">{contagem[s]}</p>
                    <p className="text-xs text-grafite/55">{nome}</p>
                  </button>
                );
              })}
            </div>

            {/* Lista */}
            <div className="mt-4">
              {pedidosFiltrados.length === 0 ? (
                <p className="py-12 text-center text-sm text-grafite/45">Nenhum pedido {filtroStatus === "todos" ? "" : filtroStatus}.</p>
              ) : (
                <div className="overflow-hidden rounded-card border border-grafite/8 bg-white shadow-sm">
                  <table className="w-full text-sm">
                    <thead className="border-b bg-nevoa text-xs text-grafite/55">
                      <tr>
                        <th className="px-4 py-2.5 text-left">Código</th>
                        <th className="px-4 py-2.5 text-left">Cliente</th>
                        <th className="px-4 py-2.5 text-left hidden sm:table-cell">Itens</th>
                        <th className="px-4 py-2.5 text-right">Total</th>
                        <th className="px-4 py-2.5 text-center">Status</th>
                        <th className="px-4 py-2.5 text-center">Tempo</th>
                        <th className="px-4 py-2.5 text-center">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {pedidosFiltrados.map((p) => {
                        const Ic = ICONES_STATUS[p.status];
                        const prox = PROXIMO[p.status];
                        return (
                          <tr key={p.id} className={p.status === "retirado" ? "opacity-50" : ""}>
                            <td className="px-4 py-3">
                              <span className="font-display font-bold whitespace-nowrap text-grafite">{p.id}</span>
                              <span className={`ml-1.5 inline-flex items-center rounded px-1 py-0.5 text-[10px] font-semibold ${
                                (p.origem ?? "online") === "online" ? "bg-roxo/10 text-roxo" : "bg-laranja/15 text-laranja-escuro"
                              }`}>
                                {(p.origem ?? "online") === "online" ? "Online" : "Local"}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-medium text-grafite">{p.cliente.nome}</p>
                              <p className="text-xs text-grafite/45">{p.cliente.telefone}</p>
                            </td>
                            <td className="px-4 py-3 text-grafite/70 hidden sm:table-cell">
                              {p.itens.map((i) => `${i.quantidade}x ${i.nome}`).join(", ")}
                            </td>
                            <td className="px-4 py-3 text-right font-semibold">{formatarPreco(p.total)}</td>
                            <td className="px-4 py-3 text-center">
                              <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-badge px-2 py-0.5 text-xs font-semibold ${CORES_STATUS[p.status]}`}>
                                <Ic className="size-3" />
                                {ETAPAS.find((e) => e.id === p.status)?.nome ?? p.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center text-xs whitespace-nowrap text-grafite/45">
                              <Clock className="inline size-3" /> {tempoDesde(p.criadoEm)}
                            </td>
                            <td className="px-4 py-3 text-center">
                              {prox ? (
                                <button onClick={() => avancar(p)} className="inline-flex items-center gap-1 rounded-botao bg-laranja px-3 py-1.5 text-xs font-semibold text-grafite hover:bg-laranja-escuro">
                                  {LABEL_ACAO[p.status]} <ArrowRight className="size-3" />
                                </button>
                              ) : (
                                <button onClick={() => excluir(p.id)} className="inline-flex items-center gap-1 rounded-botao bg-grafite/5 px-3 py-1.5 text-xs text-grafite/55 hover:bg-alerta/10 hover:text-alerta">
                                  <Trash2 className="size-3" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {/* ===== ABA CLIENTES ===== */}
        {aba === "clientes" && (
          <>
            <div className="relative mb-4">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grafite/45" />
              <input
                value={buscaCliente}
                onChange={(e) => setBuscaCliente(e.target.value)}
                placeholder="Buscar por nome ou telefone..."
                className="w-full rounded-card border border-grafite/10 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm focus:border-laranja focus:ring-4 focus:ring-laranja/15 focus:outline-none"
              />
            </div>

            {clientesFiltrados.length === 0 ? (
              <p className="py-12 text-center text-sm text-grafite/45">Nenhum cliente encontrado.</p>
            ) : (
              <div className="overflow-hidden rounded-card border border-grafite/8 bg-white shadow-sm">
                <table className="w-full text-sm">
                  <thead className="border-b bg-nevoa text-xs text-grafite/55">
                    <tr>
                      <th className="px-4 py-2.5 text-left">Nome</th>
                      <th className="px-4 py-2.5 text-left">Telefone</th>
                      <th className="px-4 py-2.5 text-center">Pedidos</th>
                      <th className="px-4 py-2.5 text-right">Total gasto</th>
                      <th className="px-4 py-2.5 text-right hidden sm:table-cell">Último pedido</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {clientesFiltrados.map((c) => (
                      <tr key={c.telefone}>
                        <td className="px-4 py-3 font-medium text-grafite">{c.nome}</td>
                        <td className="px-4 py-3 text-grafite/70">{formatarTelefone(c.telefone)}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="inline-flex items-center rounded-full bg-roxo/10 px-2 py-0.5 text-xs font-semibold text-roxo">{c.pedidos}</span>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold">{formatarPreco(c.total)}</td>
                        <td className="px-4 py-3 text-right text-xs text-grafite/45 hidden sm:table-cell">{formatarData(c.ultimo)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <p className="mt-3 text-xs text-grafite/45 text-center">{clientes.length} cliente{clientes.length !== 1 ? "s" : ""} cadastrado{clientes.length !== 1 ? "s" : ""}</p>
          </>
        )}

        {/* ===== ABA FINANCEIRO ===== */}
        {aba === "financeiro" && (
          (() => {
            const pedidosFin = filtroOrigem === "todos" ? pedidos : pedidos.filter((p) => (p.origem ?? "online") === filtroOrigem);
            const finAndamento = pedidosFin.filter((p) => p.status !== "retirado").reduce((s, p) => s + p.total, 0);
            const finFinalizado = pedidosFin.filter((p) => p.status === "retirado").reduce((s, p) => s + p.total, 0);
            const finTotal = pedidosFin.reduce((s, p) => s + p.total, 0);
            const qtdAndamento = pedidosFin.filter((p) => p.status !== "retirado").length;
            const qtdFinalizado = pedidosFin.filter((p) => p.status === "retirado").length;
            return (
              <>
                {/* Filtro de origem */}
                <div className="mb-4 flex items-center gap-2">
                  {([
                    { id: "todos" as const, nome: "Todos", icone: TrendingUp },
                    { id: "online" as const, nome: "Online", icone: Globe },
                    { id: "local" as const, nome: "Loja física", icone: Store },
                  ]).map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setFiltroOrigem(f.id)}
                      className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                        filtroOrigem === f.id
                          ? "bg-grafite text-white shadow-sm"
                          : "bg-white text-grafite/70 border border-grafite/10 hover:bg-nevoa"
                      }`}
                    >
                      <f.icone className="size-4" /> {f.nome}
                    </button>
                  ))}
                </div>

                {/* Cards resumo */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-card border border-grafite/8 bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-full bg-mostarda/25">
                        <Clock className="size-5 text-grafite" />
                      </div>
                      <div>
                        <p className="text-xs text-grafite/55">Em andamento</p>
                        <p className="text-xl font-bold text-grafite">{formatarPreco(finAndamento)}</p>
                        <p className="text-xs text-grafite/45">{qtdAndamento} pedido{qtdAndamento !== 1 ? "s" : ""}</p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-card border border-grafite/8 bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-full bg-sucesso/15">
                        <CheckCircle2 className="size-5 text-sucesso" />
                      </div>
                      <div>
                        <p className="text-xs text-grafite/55">Finalizados</p>
                        <p className="text-xl font-bold text-grafite">{formatarPreco(finFinalizado)}</p>
                        <p className="text-xs text-grafite/45">{qtdFinalizado} pedido{qtdFinalizado !== 1 ? "s" : ""}</p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-card border border-grafite/8 bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-full bg-laranja/15">
                        <TrendingUp className="size-5 text-laranja" />
                      </div>
                      <div>
                        <p className="text-xs text-grafite/55">Total geral</p>
                        <p className="text-xl font-bold text-grafite">{formatarPreco(finTotal)}</p>
                        <p className="text-xs text-grafite/45">{pedidosFin.length} pedido{pedidosFin.length !== 1 ? "s" : ""}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Produtos mais vendidos */}
                <div className="mt-5 rounded-card border border-grafite/8 bg-white p-5 shadow-sm">
                  <h2 className="mb-3 text-sm font-bold text-grafite">Produtos mais vendidos</h2>
                  {(() => {
                    const mapa = new Map<string, { nome: string; qtd: number; total: number }>();
                    for (const p of pedidosFin) {
                      for (const i of p.itens) {
                        const atual = mapa.get(i.produtoId) ?? { nome: i.nome, qtd: 0, total: 0 };
                        atual.qtd += i.quantidade;
                        atual.total += i.subtotal;
                        mapa.set(i.produtoId, atual);
                      }
                    }
                    const lista = Array.from(mapa.values()).sort((a, b) => b.qtd - a.qtd);
                    if (lista.length === 0) return <p className="text-sm text-grafite/45">Nenhum dado ainda.</p>;
                    const maxQtd = lista[0].qtd;
                    return (
                      <div className="space-y-2">
                        {lista.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            <span className="w-6 text-right text-xs font-bold text-grafite/45">{idx + 1}.</span>
                            <div className="flex-1">
                              <div className="flex justify-between text-sm">
                                <span className="font-medium text-grafite">{item.nome}</span>
                                <span className="text-grafite/55">{item.qtd} un · {formatarPreco(item.total)}</span>
                              </div>
                              <div className="mt-1 h-1.5 rounded-full bg-grafite/5">
                                <div className="h-1.5 rounded-full bg-laranja transition-all" style={{ width: `${(item.qtd / maxQtd) * 100}%` }} />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </>
            );
          })()
        )}
      </div>
    </div>
  );
}
