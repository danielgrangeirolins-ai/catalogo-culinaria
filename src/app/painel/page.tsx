"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutGrid, ClipboardList, Users, Wallet, UtensilsCrossed, Package, Layers, Tag,
  Clock, CheckCircle2, ShoppingBag, Receipt, TrendingUp, ArrowRight, Trash2, RefreshCw,
  Search, Globe, Store, ChefHat,
} from "lucide-react";
import { formatarPreco, formatarTelefone } from "@/lib/formato";
import { IconeTobrocado } from "@/components/LogoTobrocado";
import { BotaoSair } from "@/components/BotaoSair";
import { LOJA } from "@/lib/produtos";
import {
  type Pedido, type StatusPedido, type OrigemPedido,
  buscarTodosPedidos, atualizarStatus, removerPedido,
} from "@/lib/pedidos";

type Secao = "painel" | "pedidos" | "clientes" | "financeiro";

const MENU: { id: Secao; nome: string; icone: typeof LayoutGrid }[] = [
  { id: "painel", nome: "Painel", icone: LayoutGrid },
  { id: "pedidos", nome: "Pedidos", icone: ClipboardList },
  { id: "clientes", nome: "Clientes", icone: Users },
  { id: "financeiro", nome: "Financeiro", icone: Wallet },
];

const EM_BREVE = [
  { nome: "Produtos", icone: Package },
  { nome: "Estoque", icone: Layers },
  { nome: "Cupons", icone: Tag },
];

const TITULOS: Record<Secao, string> = {
  painel: "Painel operacional",
  pedidos: "Pedidos",
  clientes: "Clientes",
  financeiro: "Financeiro",
};

const CORES_STATUS: Record<StatusPedido, string> = {
  recebido: "bg-mostarda text-grafite",
  preparando: "bg-roxo text-white",
  pronto: "bg-sucesso text-white",
  retirado: "bg-grafite/8 text-grafite/55",
};

const PONTO_STATUS: Record<StatusPedido, string> = {
  recebido: "bg-mostarda",
  preparando: "bg-roxo",
  pronto: "bg-sucesso",
  retirado: "bg-grafite/30",
};

const NOME_STATUS: Record<StatusPedido, string> = {
  recebido: "Recebido",
  preparando: "Em preparo",
  pronto: "Pronto p/ retirada",
  retirado: "Retirado",
};

const PROXIMO: Record<StatusPedido, StatusPedido | null> = {
  recebido: "preparando",
  preparando: "pronto",
  pronto: "retirado",
  retirado: null,
};

const LABEL_ACAO: Record<StatusPedido, string> = {
  recebido: "Iniciar preparo",
  preparando: "Marcar pronto",
  pronto: "Marcar retirado",
  retirado: "",
};

type Cliente = { nome: string; telefone: string; pedidos: number; total: number; ultimo: string };

function extrairClientes(pedidos: Pedido[]): Cliente[] {
  const mapa = new Map<string, Cliente>();
  for (const p of pedidos) {
    const atual = mapa.get(p.cliente.telefone);
    if (atual) {
      atual.pedidos++;
      atual.total += p.total;
      if (p.criadoEm > atual.ultimo) atual.ultimo = p.criadoEm;
    } else {
      mapa.set(p.cliente.telefone, { nome: p.cliente.nome, telefone: p.cliente.telefone, pedidos: 1, total: p.total, ultimo: p.criadoEm });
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
  if (min < 60) return `há ${min} min`;
  if (min < 1440) return `há ${Math.floor(min / 60)} h`;
  return `há ${Math.floor(min / 1440)} d`;
}

function ehHoje(iso: string) {
  return new Date(iso).toDateString() === new Date().toDateString();
}

function BadgeOrigem({ origem }: { origem?: OrigemPedido }) {
  const online = (origem ?? "online") === "online";
  return (
    <span className={`inline-flex items-center gap-1 rounded-badge px-1.5 py-0.5 text-[10px] font-semibold ${online ? "bg-roxo/10 text-roxo" : "bg-laranja/15 text-laranja-escuro"}`}>
      {online ? <Globe className="size-2.5" /> : <Store className="size-2.5" />}
      {online ? "Online" : "Loja"}
    </span>
  );
}

function Vazio({ texto }: { texto: string }) {
  return <p className="py-10 text-center text-sm text-grafite/45">{texto}</p>;
}

export default function Painel() {
  const [secao, setSecao] = useState<Secao>("painel");
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [filtroStatus, setFiltroStatus] = useState<StatusPedido | "todos">("todos");
  const [filtroOrigem, setFiltroOrigem] = useState<OrigemPedido | "todos">("todos");
  const [busca, setBusca] = useState("");
  const [, setTique] = useState(0); // força atualizar os "há X min"

  const carregar = useCallback(() => {
    setPedidos(buscarTodosPedidos());
    setTique((t) => t + 1);
  }, []);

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

  // Busca única do topo: vale para pedidos (código, nome, telefone) e clientes.
  const termo = busca.trim().toLowerCase();
  const casa = (p: Pedido) =>
    !termo || p.id.toLowerCase().includes(termo) || p.cliente.nome.toLowerCase().includes(termo) || p.cliente.telefone.includes(termo);

  const hoje = pedidos.filter((p) => ehHoje(p.criadoEm));
  const vendidoHoje = hoje.reduce((s, p) => s + p.total, 0);
  const ticketMedio = hoje.length ? vendidoHoje / hoje.length : 0;
  const ativos = pedidos.filter((p) => p.status !== "retirado" && casa(p));
  const porStatus = (s: StatusPedido) => ativos.filter((p) => p.status === s);

  const dataHoje = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const subtitulo: Record<Secao, string> = {
    painel: `${dataHoje.charAt(0).toUpperCase()}${dataHoje.slice(1)} · Retirada na loja`,
    pedidos: `${pedidos.length} pedido${pedidos.length !== 1 ? "s" : ""} no total`,
    clientes: "Quem já pediu pela loja",
    financeiro: "Vendas online e da loja física",
  };

  return (
    <div className="min-h-screen bg-nevoa lg:flex">
      {/* ===== MENU LATERAL ===== */}
      <aside className="bg-grafite text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col">
        <div className="flex items-center justify-between gap-3 px-4 py-4 lg:px-5 lg:py-6">
          <span className="flex items-center gap-2.5">
            <IconeTobrocado className="size-9" />
            <span className="leading-tight">
              <span className="block font-display text-base font-extrabold tracking-tight">TôBROCADO</span>
              <span className="block text-xs text-white/55">Painel da equipe</span>
            </span>
          </span>
          <div className="lg:hidden">
            <BotaoSair />
          </div>
        </div>

        <nav className="sem-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3 lg:pb-0">
          {MENU.map((m) => (
            <button
              key={m.id}
              onClick={() => setSecao(m.id)}
              className={`flex shrink-0 items-center gap-3 rounded-botao px-3 py-2.5 text-sm font-medium transition lg:text-[15px] ${
                secao === m.id ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              <m.icone className={`size-5 ${secao === m.id ? "text-mostarda" : ""}`} /> {m.nome}
            </button>
          ))}
          <Link
            href="/cozinha"
            className="flex shrink-0 items-center gap-3 rounded-botao px-3 py-2.5 text-sm font-medium text-white/60 transition hover:bg-white/5 hover:text-white lg:text-[15px]"
          >
            <UtensilsCrossed className="size-5" /> Cozinha
          </Link>
        </nav>

        <div className="hidden px-6 pt-8 lg:block">
          <p className="mb-2 text-[11px] font-semibold tracking-[0.2em] text-white/40 uppercase">Em breve</p>
          {EM_BREVE.map((e) => (
            <p key={e.nome} className="flex items-center gap-3 py-2 text-sm text-white/35">
              <e.icone className="size-4" /> {e.nome}
            </p>
          ))}
        </div>

        <div className="mt-auto hidden border-t border-white/10 px-5 py-4 lg:block">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-full bg-roxo font-display text-sm font-bold">CP</span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-sm font-semibold">{LOJA.nome}</span>
              <span className="block text-xs text-white/50">Equipe</span>
            </span>
          </div>
          <div className="mt-3">
            <BotaoSair />
          </div>
        </div>
      </aside>

      {/* ===== CONTEÚDO ===== */}
      <main className="min-w-0 flex-1 px-4 py-5 lg:px-8 lg:py-7">
        <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-grafite lg:text-3xl">{TITULOS[secao]}</h1>
            <p className="text-sm text-grafite/55">{subtitulo[secao]}</p>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-grafite/40" />
              <input
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar pedido ou cliente"
                className="campo pl-9"
              />
            </div>
            <button onClick={carregar} className="btn btn-secundario shrink-0 px-3" aria-label="Atualizar">
              <RefreshCw className="size-4" />
            </button>
          </div>
        </header>

        {/* ===== PAINEL ===== */}
        {secao === "painel" && (
          <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
            <div className="min-w-0">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <CardResumo icone={Receipt} cor="text-sucesso" titulo="Pedidos hoje" valor={String(hoje.length)} detalhe={`${hoje.filter((p) => (p.origem ?? "online") === "online").length} online · ${hoje.filter((p) => p.origem === "local").length} loja`} />
                <CardResumo icone={Clock} cor="text-roxo" titulo="Em preparo" valor={String(porStatus("preparando").length)} detalhe="pedidos na cozinha" />
                <CardResumo icone={ShoppingBag} cor="text-laranja" titulo="Prontos" valor={String(porStatus("pronto").length)} detalhe="esperando retirada" destaque={porStatus("pronto").length > 0} />
                <CardResumo icone={Wallet} cor="text-grafite" titulo="Vendido hoje" valor={formatarPreco(vendidoHoje)} detalhe={`ticket médio ${formatarPreco(ticketMedio)}`} />
              </div>

              <h2 className="mt-6 mb-3 font-display text-lg font-bold text-grafite">Fila de pedidos</h2>
              <div className="grid gap-3 md:grid-cols-3">
                {(["recebido", "preparando", "pronto"] as StatusPedido[]).map((s) => {
                  const lista = porStatus(s);
                  return (
                    <section key={s} className="rounded-card bg-grafite/[0.04] p-3">
                      <div className="mb-3 flex items-center justify-between px-1">
                        <h3 className="flex items-center gap-2 font-display font-semibold text-grafite">
                          <span className={`size-2.5 rounded-full ${PONTO_STATUS[s]}`} /> {NOME_STATUS[s]}
                        </h3>
                        <span className="flex size-7 items-center justify-center rounded-full bg-white text-sm font-bold text-grafite shadow-sm">{lista.length}</span>
                      </div>
                      <div className="space-y-2.5">
                        {lista.length === 0 && <p className="py-6 text-center text-xs text-grafite/40">Nada aqui</p>}
                        {lista.map((p) => (
                          <article key={p.id} className="rounded-botao border border-grafite/8 bg-white p-3.5 shadow-sm">
                            <div className="flex items-start justify-between gap-2">
                              <p className="truncate font-display font-bold text-grafite">{p.cliente.nome}</p>
                              <span className="shrink-0 text-xs text-grafite/45">{tempoDesde(p.criadoEm)}</span>
                            </div>
                            <p className="mt-1 line-clamp-2 text-sm text-grafite/65">
                              {p.itens.map((i) => `${i.quantidade}x ${i.nome}`).join(" · ")}
                            </p>
                            {p.cliente.observacao && (
                              <p className="mt-1 line-clamp-2 text-xs font-medium text-laranja-escuro">Obs.: {p.cliente.observacao}</p>
                            )}
                            <p className="mt-1 flex items-center gap-2 text-xs text-grafite/45">
                              {p.id} <BadgeOrigem origem={p.origem} />
                            </p>
                            <div className="mt-3 flex items-center justify-between gap-2 border-t border-grafite/8 pt-3">
                              <button onClick={() => avancar(p)} className="rounded-badge bg-grafite/6 px-2.5 py-1.5 text-xs font-semibold text-grafite hover:bg-laranja hover:text-grafite">
                                {LABEL_ACAO[p.status]}
                              </button>
                              <span className="preco font-bold text-grafite">{formatarPreco(p.total)}</span>
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              <GraficoPorHora pedidos={hoje} />
              <MaisVendidos pedidos={hoje} titulo="Mais vendidos hoje" />
            </div>
          </div>
        )}

        {/* ===== PEDIDOS ===== */}
        {secao === "pedidos" && (
          <>
            <div className="sem-scrollbar mb-4 flex gap-2 overflow-x-auto">
              {(["todos", "recebido", "preparando", "pronto", "retirado"] as const).map((s) => {
                const qtd = s === "todos" ? pedidos.length : pedidos.filter((p) => p.status === s).length;
                return (
                  <button
                    key={s}
                    onClick={() => setFiltroStatus(s)}
                    className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                      filtroStatus === s ? "bg-grafite text-white" : "border border-grafite/10 bg-white text-grafite/70 hover:bg-nevoa"
                    }`}
                  >
                    {s !== "todos" && <span className={`size-2 rounded-full ${PONTO_STATUS[s]}`} />}
                    {s === "todos" ? "Todos" : NOME_STATUS[s]} <span className="opacity-60">{qtd}</span>
                  </button>
                );
              })}
            </div>
            {(() => {
              const lista = pedidos.filter((p) => (filtroStatus === "todos" || p.status === filtroStatus) && casa(p));
              if (lista.length === 0) return <Vazio texto="Nenhum pedido encontrado." />;
              return (
                <div className="overflow-x-auto rounded-card border border-grafite/8 bg-white shadow-sm">
                  <table className="w-full text-sm">
                    <thead className="border-b bg-nevoa text-xs text-grafite/55">
                      <tr>
                        <th className="px-4 py-3 text-left">Pedido</th>
                        <th className="px-4 py-3 text-left">Cliente</th>
                        <th className="hidden px-4 py-3 text-left md:table-cell">Itens</th>
                        <th className="px-4 py-3 text-right">Total</th>
                        <th className="px-4 py-3 text-center">Status</th>
                        <th className="px-4 py-3 text-center">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {lista.map((p) => (
                        <tr key={p.id} className={p.status === "retirado" ? "opacity-55" : ""}>
                          <td className="px-4 py-3">
                            <p className="font-display font-bold whitespace-nowrap text-grafite">{p.id}</p>
                            <p className="mt-0.5 flex items-center gap-1.5 text-xs whitespace-nowrap text-grafite/45">
                              <BadgeOrigem origem={p.origem} /> {tempoDesde(p.criadoEm)}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-grafite">{p.cliente.nome}</p>
                            <p className="text-xs whitespace-nowrap text-grafite/45">{formatarTelefone(p.cliente.telefone)}</p>
                          </td>
                          <td className="hidden px-4 py-3 text-grafite/70 md:table-cell">
                            {p.itens.map((i) => `${i.quantidade}x ${i.nome}`).join(", ")}
                          </td>
                          <td className="preco px-4 py-3 text-right font-semibold whitespace-nowrap">{formatarPreco(p.total)}</td>
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-flex rounded-badge px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${CORES_STATUS[p.status]}`}>
                              {NOME_STATUS[p.status]}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            {PROXIMO[p.status] ? (
                              <button onClick={() => avancar(p)} className="inline-flex items-center gap-1 rounded-botao bg-laranja px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-grafite hover:bg-laranja-escuro">
                                {LABEL_ACAO[p.status]} <ArrowRight className="size-3" />
                              </button>
                            ) : (
                              <button onClick={() => excluir(p.id)} aria-label="Apagar pedido" className="inline-flex rounded-botao bg-grafite/5 p-2 text-grafite/55 hover:bg-alerta/10 hover:text-alerta">
                                <Trash2 className="size-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </>
        )}

        {/* ===== CLIENTES ===== */}
        {secao === "clientes" && (() => {
          const clientes = extrairClientes(pedidos);
          const lista = clientes.filter((c) => !termo || c.nome.toLowerCase().includes(termo) || c.telefone.includes(termo));
          if (lista.length === 0) return <Vazio texto="Nenhum cliente encontrado." />;
          return (
            <>
              <div className="overflow-x-auto rounded-card border border-grafite/8 bg-white shadow-sm">
                <table className="w-full text-sm">
                  <thead className="border-b bg-nevoa text-xs text-grafite/55">
                    <tr>
                      <th className="px-4 py-3 text-left">Nome</th>
                      <th className="px-4 py-3 text-left">Telefone</th>
                      <th className="px-4 py-3 text-center">Pedidos</th>
                      <th className="px-4 py-3 text-right">Total gasto</th>
                      <th className="hidden px-4 py-3 text-right sm:table-cell">Último pedido</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {lista.map((c) => (
                      <tr key={c.telefone}>
                        <td className="px-4 py-3">
                          <span className="flex items-center gap-3">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-roxo/10 text-xs font-bold text-roxo">
                              {c.nome.split(" ").slice(0, 2).map((n) => n[0]).join("").toUpperCase()}
                            </span>
                            <span className="font-medium text-grafite">{c.nome}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-grafite/70">{formatarTelefone(c.telefone)}</td>
                        <td className="px-4 py-3 text-center font-semibold">{c.pedidos}</td>
                        <td className="preco px-4 py-3 text-right font-semibold whitespace-nowrap">{formatarPreco(c.total)}</td>
                        <td className="hidden px-4 py-3 text-right text-xs text-grafite/45 sm:table-cell">{formatarData(c.ultimo)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-center text-xs text-grafite/45">
                {clientes.length} cliente{clientes.length !== 1 ? "s" : ""}
              </p>
            </>
          );
        })()}

        {/* ===== FINANCEIRO ===== */}
        {secao === "financeiro" && (() => {
          const fin = filtroOrigem === "todos" ? pedidos : pedidos.filter((p) => (p.origem ?? "online") === filtroOrigem);
          const andamento = fin.filter((p) => p.status !== "retirado");
          const finalizados = fin.filter((p) => p.status === "retirado");
          const soma = (l: Pedido[]) => l.reduce((s, p) => s + p.total, 0);
          return (
            <>
              <div className="mb-4 flex flex-wrap gap-2">
                {([
                  { id: "todos" as const, nome: "Todos", icone: TrendingUp },
                  { id: "online" as const, nome: "Online", icone: Globe },
                  { id: "local" as const, nome: "Loja física", icone: Store },
                ]).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFiltroOrigem(f.id)}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                      filtroOrigem === f.id ? "bg-grafite text-white" : "border border-grafite/10 bg-white text-grafite/70 hover:bg-nevoa"
                    }`}
                  >
                    <f.icone className="size-4" /> {f.nome}
                  </button>
                ))}
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <CardResumo icone={Clock} cor="text-roxo" titulo="Em andamento" valor={formatarPreco(soma(andamento))} detalhe={`${andamento.length} pedido${andamento.length !== 1 ? "s" : ""}`} />
                <CardResumo icone={CheckCircle2} cor="text-sucesso" titulo="Finalizados" valor={formatarPreco(soma(finalizados))} detalhe={`${finalizados.length} pedido${finalizados.length !== 1 ? "s" : ""}`} />
                <CardResumo icone={TrendingUp} cor="text-laranja" titulo="Total geral" valor={formatarPreco(soma(fin))} detalhe={`${fin.length} pedido${fin.length !== 1 ? "s" : ""}`} />
              </div>
              <div className="mt-4">
                <MaisVendidos pedidos={fin} titulo="Produtos mais vendidos" />
              </div>
            </>
          );
        })()}
      </main>
    </div>
  );
}

function CardResumo({
  icone: Icone, cor, titulo, valor, detalhe, destaque,
}: {
  icone: typeof Clock; cor: string; titulo: string; valor: string; detalhe: string; destaque?: boolean;
}) {
  return (
    <div className={`rounded-card border bg-white p-4 shadow-sm ${destaque ? "border-laranja ring-2 ring-laranja/15" : "border-grafite/8"}`}>
      <p className="flex items-center gap-2 text-sm text-grafite/60">
        <Icone className={`size-4 ${cor}`} /> {titulo}
      </p>
      <p className="preco mt-2 font-display text-2xl font-bold text-grafite lg:text-[28px]">{valor}</p>
      <p className="mt-0.5 text-xs text-grafite/50">{detalhe}</p>
    </div>
  );
}

function GraficoPorHora({ pedidos }: { pedidos: Pedido[] }) {
  // Últimas 8 horas até agora.
  const agora = new Date().getHours();
  const horas = Array.from({ length: 8 }, (_, i) => (agora - 7 + i + 24) % 24);
  const contagem = horas.map((h) => pedidos.filter((p) => new Date(p.criadoEm).getHours() === h).length);
  const max = Math.max(1, ...contagem);

  return (
    <section className="rounded-card border border-grafite/8 bg-white p-4 shadow-sm">
      <h2 className="font-display font-bold text-grafite">Pedidos por hora</h2>
      <p className="text-xs text-grafite/50">Hoje, últimas 8 horas</p>
      <div className="mt-4 flex h-36 items-end gap-1.5">
        {contagem.map((c, i) => (
          <div key={horas[i]} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            {c > 0 && <span className="text-[10px] font-semibold text-grafite/60">{c}</span>}
            <div
              className={`w-full rounded-t-[4px] ${c > 0 ? "bg-laranja" : "bg-grafite/6"}`}
              style={{ height: c > 0 ? `${(c / max) * 100}%` : "4px" }}
              title={`${horas[i]}h: ${c} pedido${c !== 1 ? "s" : ""}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1.5">
        {horas.map((h) => (
          <span key={h} className="flex-1 text-center text-[10px] text-grafite/45">{h}h</span>
        ))}
      </div>
    </section>
  );
}

function MaisVendidos({ pedidos, titulo }: { pedidos: Pedido[]; titulo: string }) {
  const mapa = new Map<string, { nome: string; qtd: number; total: number }>();
  for (const p of pedidos) {
    for (const i of p.itens) {
      const atual = mapa.get(i.produtoId) ?? { nome: i.nome, qtd: 0, total: 0 };
      atual.qtd += i.quantidade;
      atual.total += i.subtotal;
      mapa.set(i.produtoId, atual);
    }
  }
  const lista = Array.from(mapa.values()).sort((a, b) => b.qtd - a.qtd);
  const max = lista[0]?.qtd ?? 1;

  return (
    <section className="rounded-card border border-grafite/8 bg-white p-4 shadow-sm">
      <h2 className="mb-3 flex items-center gap-2 font-display font-bold text-grafite">
        <ChefHat className="size-4 text-laranja" /> {titulo}
      </h2>
      {lista.length === 0 ? (
        <p className="text-sm text-grafite/45">Nenhuma venda ainda.</p>
      ) : (
        <div className="space-y-3">
          {lista.map((item, idx) => (
            <div key={item.nome}>
              <div className="flex justify-between gap-2 text-sm">
                <span className="min-w-0 truncate font-medium text-grafite">
                  <span className="mr-1.5 text-grafite/40">{idx + 1}.</span>
                  {item.nome}
                </span>
                <span className="preco shrink-0 text-grafite/55">{item.qtd} un</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-grafite/6">
                <div className="h-1.5 rounded-full bg-laranja" style={{ width: `${(item.qtd / max) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
