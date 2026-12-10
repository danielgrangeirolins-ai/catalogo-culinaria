"use client";

import { useCallback, useEffect, useState } from "react";
import { ChefHat, Clock, CheckCircle2, Package, ArrowRight, Trash2, RefreshCw } from "lucide-react";
import { formatarPreco } from "@/lib/formato";
import { LogoTobrocado } from "@/components/LogoTobrocado";
import { BotaoSair } from "@/components/BotaoSair";
import { type Pedido, type StatusPedido, ETAPAS, buscarTodosPedidos, atualizarStatus, removerPedido } from "@/lib/pedidos";

const ICONES_STATUS: Record<StatusPedido, typeof ChefHat> = {
  recebido: Package,
  preparando: ChefHat,
  pronto: CheckCircle2,
  retirado: CheckCircle2,
};

const CORES_STATUS: Record<StatusPedido, string> = {
  recebido: "bg-mostarda/20 text-grafite border-mostarda",
  preparando: "bg-laranja/15 text-laranja-escuro border-laranja/50",
  pronto: "bg-sucesso/12 text-sucesso border-sucesso/50",
  retirado: "bg-grafite/5 text-grafite/50 border-grafite/15",
};

const PROXIMO: Record<StatusPedido, StatusPedido | null> = {
  recebido: "preparando",
  preparando: "pronto",
  pronto: "retirado",
  retirado: null,
};

const LABEL_PROXIMO: Record<StatusPedido, string> = {
  recebido: "Iniciar preparo",
  preparando: "Marcar como pronto",
  pronto: "Confirmar retirada",
  retirado: "",
};

function tempoDesde(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `${min}min`;
  return `${Math.floor(min / 60)}h${min % 60}min`;
}

export default function Cozinha() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [filtro, setFiltro] = useState<StatusPedido | "todos">("todos");

  const carregar = useCallback(() => {
    setPedidos(buscarTodosPedidos());
  }, []);

  useEffect(() => {
    carregar();
    const id = setInterval(carregar, 3000);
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

  const filtrados = filtro === "todos" ? pedidos : pedidos.filter((p) => p.status === filtro);

  const contagem = {
    recebido: pedidos.filter((p) => p.status === "recebido").length,
    preparando: pedidos.filter((p) => p.status === "preparando").length,
    pronto: pedidos.filter((p) => p.status === "pronto").length,
  };

  return (
    <div className="min-h-screen bg-nevoa">
      <header className="padrao-pontos px-4 py-4 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <LogoTobrocado tamanho="sm" subtitulo={false} />
            <span className="hidden h-8 w-px bg-white/15 sm:block" />
            <div className="hidden sm:block">
              <h1 className="flex items-center gap-2 font-display text-lg font-bold">
                <ChefHat className="size-5 text-laranja" /> Painel da Cozinha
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
      </header>

      <div className="mx-auto max-w-6xl px-4 py-4">
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => setFiltro(filtro === "recebido" ? "todos" : "recebido")}
            className={`rounded-card border-2 p-3 text-center transition ${filtro === "recebido" ? "border-mostarda bg-mostarda/15" : "border-grafite/10 bg-white"}`}
          >
            <p className="text-2xl font-bold text-grafite">{contagem.recebido}</p>
            <p className="text-xs font-medium text-grafite/70">Novos</p>
          </button>
          <button
            onClick={() => setFiltro(filtro === "preparando" ? "todos" : "preparando")}
            className={`rounded-card border-2 p-3 text-center transition ${filtro === "preparando" ? "border-laranja bg-laranja/10" : "border-grafite/10 bg-white"}`}
          >
            <p className="text-2xl font-bold text-laranja">{contagem.preparando}</p>
            <p className="text-xs font-medium text-grafite/70">Preparando</p>
          </button>
          <button
            onClick={() => setFiltro(filtro === "pronto" ? "todos" : "pronto")}
            className={`rounded-card border-2 p-3 text-center transition ${filtro === "pronto" ? "border-sucesso bg-sucesso/10" : "border-grafite/10 bg-white"}`}
          >
            <p className="text-2xl font-bold text-sucesso">{contagem.pronto}</p>
            <p className="text-xs font-medium text-grafite/70">Prontos</p>
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-8">
        {filtrados.length === 0 ? (
          <div className="mt-12 text-center">
            <ChefHat className="mx-auto size-12 text-grafite/20" />
            <p className="mt-3 text-sm text-grafite/45">
              {filtro === "todos" ? "Nenhum pedido ainda." : `Nenhum pedido ${filtro}.`}
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtrados.map((pedido) => {
              const Icone = ICONES_STATUS[pedido.status];
              const prox = PROXIMO[pedido.status];
              return (
                <div key={pedido.id} className={`rounded-card border bg-white shadow-sm transition ${pedido.status === "retirado" ? "opacity-50" : ""}`}>
                  <div className="flex items-center justify-between border-b px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-grafite">{pedido.id}</span>
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${CORES_STATUS[pedido.status]}`}>
                        <Icone className="size-3" />
                        {ETAPAS.find((e) => e.id === pedido.status)?.nome ?? pedido.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-grafite/45">
                      <Clock className="size-3" />
                      {tempoDesde(pedido.criadoEm)}
                    </div>
                  </div>

                  <div className="border-b px-4 py-2">
                    <p className="text-sm font-semibold text-grafite">{pedido.cliente.nome}</p>
                    <p className="text-xs text-grafite/55">{pedido.cliente.telefone}</p>
                    {pedido.cliente.observacao && (
                      <p className="mt-1 text-xs text-roxo italic">{pedido.cliente.observacao}</p>
                    )}
                  </div>

                  <div className="px-4 py-2">
                    {pedido.itens.map((item) => (
                      <div key={item.produtoId} className="flex justify-between py-0.5 text-sm">
                        <span className="text-grafite/80">{item.quantidade}x {item.nome}</span>
                        <span className="text-grafite/55">{formatarPreco(item.subtotal)}</span>
                      </div>
                    ))}
                    <div className="mt-1 flex justify-between border-t pt-1 text-sm font-bold">
                      <span>Total</span>
                      <span className="text-laranja">{formatarPreco(pedido.total)}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 border-t px-4 py-3">
                    {prox && (
                      <button
                        onClick={() => avancar(pedido)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-botao bg-laranja px-3 py-2.5 text-sm font-semibold text-grafite hover:bg-laranja-escuro transition"
                      >
                        {LABEL_PROXIMO[pedido.status]} <ArrowRight className="size-4" />
                      </button>
                    )}
                    {pedido.status === "retirado" && (
                      <button
                        onClick={() => excluir(pedido.id)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-botao bg-grafite/5 px-3 py-2.5 text-sm text-grafite/55 hover:bg-alerta/10 hover:text-alerta transition"
                      >
                        <Trash2 className="size-4" /> Remover
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
