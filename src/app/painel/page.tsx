"use client";

import { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard, ShoppingBag, Users, DollarSign,
  Clock, CheckCircle2, Package, ChefHat,
  TrendingUp, ArrowRight, Trash2, RefreshCw, Search,
  Globe, Store,
} from "lucide-react";
import { formatarPreco } from "@/lib/formato";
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
  recebido: "bg-amber-100 text-amber-800",
  preparando: "bg-orange-100 text-orange-800",
  pronto: "bg-green-100 text-green-800",
  retirado: "bg-gray-100 text-gray-500",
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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <LayoutDashboard className="size-6 text-verde-700" />
            <div>
              <h1 className="text-lg font-bold text-gray-900">Dashboard</h1>
              <p className="text-xs text-gray-500">Culinária do Portugal</p>
            </div>
          </div>
          <button onClick={carregar} className="flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-600 hover:bg-gray-200">
            <RefreshCw className="size-4" /> Atualizar
          </button>
        </div>
        {/* Abas */}
        <div className="mx-auto max-w-6xl px-4">
          <nav className="flex gap-1">
            {ABAS.map((a) => (
              <button
                key={a.id}
                onClick={() => setAba(a.id)}
                className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
                  aba === a.id ? "border-verde-700 text-verde-700" : "border-transparent text-gray-500 hover:text-gray-700"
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
                    className={`rounded-xl border-2 p-3 text-center transition ${filtroStatus === s ? "border-verde-600 bg-verde-50" : "border-gray-200 bg-white"}`}
                  >
                    <Ic className={`mx-auto size-5 ${filtroStatus === s ? "text-verde-700" : "text-gray-400"}`} />
                    <p className="mt-1 text-xl font-bold text-gray-900">{contagem[s]}</p>
                    <p className="text-xs text-gray-500">{nome}</p>
                  </button>
                );
              })}
            </div>

            {/* Lista */}
            <div className="mt-4">
              {pedidosFiltrados.length === 0 ? (
                <p className="py-12 text-center text-sm text-gray-400">Nenhum pedido {filtroStatus === "todos" ? "" : filtroStatus}.</p>
              ) : (
                <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
                  <table className="w-full text-sm">
                    <thead className="border-b bg-gray-50 text-xs text-gray-500">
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
                              <span className="font-bold text-gray-900">{p.id}</span>
                              <span className={`ml-1.5 inline-flex items-center rounded px-1 py-0.5 text-[10px] font-semibold ${
                                (p.origem ?? "online") === "online" ? "bg-blue-50 text-blue-600" : "bg-purple-50 text-purple-600"
                              }`}>
                                {(p.origem ?? "online") === "online" ? "Online" : "Local"}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-medium text-gray-800">{p.cliente.nome}</p>
                              <p className="text-xs text-gray-400">{p.cliente.telefone}</p>
                            </td>
                            <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">
                              {p.itens.map((i) => `${i.quantidade}x ${i.nome}`).join(", ")}
                            </td>
                            <td className="px-4 py-3 text-right font-semibold">{formatarPreco(p.total)}</td>
                            <td className="px-4 py-3 text-center">
                              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${CORES_STATUS[p.status]}`}>
                                <Ic className="size-3" />
                                {ETAPAS.find((e) => e.id === p.status)?.nome ?? p.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center text-xs text-gray-400">
                              <Clock className="inline size-3" /> {tempoDesde(p.criadoEm)}
                            </td>
                            <td className="px-4 py-3 text-center">
                              {prox ? (
                                <button onClick={() => avancar(p)} className="inline-flex items-center gap-1 rounded-lg bg-verde-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-verde-800">
                                  {LABEL_ACAO[p.status]} <ArrowRight className="size-3" />
                                </button>
                              ) : (
                                <button onClick={() => excluir(p.id)} className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1.5 text-xs text-gray-500 hover:bg-red-50 hover:text-red-600">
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
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
              <input
                value={buscaCliente}
                onChange={(e) => setBuscaCliente(e.target.value)}
                placeholder="Buscar por nome ou telefone..."
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm focus:border-verde-600 focus:ring-1 focus:ring-verde-600 focus:outline-none"
              />
            </div>

            {clientesFiltrados.length === 0 ? (
              <p className="py-12 text-center text-sm text-gray-400">Nenhum cliente encontrado.</p>
            ) : (
              <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
                <table className="w-full text-sm">
                  <thead className="border-b bg-gray-50 text-xs text-gray-500">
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
                        <td className="px-4 py-3 font-medium text-gray-900">{c.nome}</td>
                        <td className="px-4 py-3 text-gray-600">{formatarTelefone(c.telefone)}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="inline-flex items-center rounded-full bg-verde-50 px-2 py-0.5 text-xs font-semibold text-verde-700">{c.pedidos}</span>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold">{formatarPreco(c.total)}</td>
                        <td className="px-4 py-3 text-right text-xs text-gray-400 hidden sm:table-cell">{formatarData(c.ultimo)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <p className="mt-3 text-xs text-gray-400 text-center">{clientes.length} cliente{clientes.length !== 1 ? "s" : ""} cadastrado{clientes.length !== 1 ? "s" : ""}</p>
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
                          ? "bg-verde-700 text-white shadow-sm"
                          : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <f.icone className="size-4" /> {f.nome}
                    </button>
                  ))}
                </div>

                {/* Cards resumo */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-full bg-amber-100">
                        <Clock className="size-5 text-amber-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Em andamento</p>
                        <p className="text-xl font-bold text-gray-900">{formatarPreco(finAndamento)}</p>
                        <p className="text-xs text-gray-400">{qtdAndamento} pedido{qtdAndamento !== 1 ? "s" : ""}</p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-full bg-green-100">
                        <CheckCircle2 className="size-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Finalizados</p>
                        <p className="text-xl font-bold text-gray-900">{formatarPreco(finFinalizado)}</p>
                        <p className="text-xs text-gray-400">{qtdFinalizado} pedido{qtdFinalizado !== 1 ? "s" : ""}</p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-full bg-verde-100">
                        <TrendingUp className="size-5 text-verde-700" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Total geral</p>
                        <p className="text-xl font-bold text-verde-800">{formatarPreco(finTotal)}</p>
                        <p className="text-xs text-gray-400">{pedidosFin.length} pedido{pedidosFin.length !== 1 ? "s" : ""}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Produtos mais vendidos */}
                <div className="mt-5 rounded-xl border bg-white p-5 shadow-sm">
                  <h2 className="mb-3 text-sm font-bold text-gray-900">Produtos mais vendidos</h2>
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
                    if (lista.length === 0) return <p className="text-sm text-gray-400">Nenhum dado ainda.</p>;
                    const maxQtd = lista[0].qtd;
                    return (
                      <div className="space-y-2">
                        {lista.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            <span className="w-6 text-right text-xs font-bold text-gray-400">{idx + 1}.</span>
                            <div className="flex-1">
                              <div className="flex justify-between text-sm">
                                <span className="font-medium text-gray-800">{item.nome}</span>
                                <span className="text-gray-500">{item.qtd} un · {formatarPreco(item.total)}</span>
                              </div>
                              <div className="mt-1 h-1.5 rounded-full bg-gray-100">
                                <div className="h-1.5 rounded-full bg-verde-600 transition-all" style={{ width: `${(item.qtd / maxQtd) * 100}%` }} />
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
