"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Search, ShoppingBag } from "lucide-react";
import { CATEGORIAS, PRODUTOS } from "@/lib/produtos";
import { formatarPreco } from "@/lib/formato";
import { enviarPedido, montarItens, type DadosCliente, type Pedido } from "@/lib/pedidos";
import { useCarrinho } from "@/components/useCarrinho";
import { Cabecalho } from "@/components/Cabecalho";
import { ProdutoCard } from "@/components/ProdutoCard";
import { Carrinho } from "@/components/Carrinho";
import { Checkout } from "@/components/Checkout";
import { Acompanhamento } from "@/components/Acompanhamento";
import { LogoTobrocado } from "@/components/LogoTobrocado";

type Tela = "catalogo" | "checkout" | "acompanhamento";

function Rodape() {
  return (
    <footer className="mt-10 border-t border-grafite/8 py-8">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-2 px-5 text-center">
        <span className="text-[11px] text-grafite/45">Cardápio digital por</span>
        <LogoTobrocado tema="claro" tamanho="sm" subtitulo={false} />
      </div>
    </footer>
  );
}

export default function Pagina() {
  const carrinho = useCarrinho();
  const [categoria, setCategoria] = useState<string>("Todos");
  const [busca, setBusca] = useState("");
  const [carrinhoAberto, setCarrinhoAberto] = useState(false);
  const [tela, setTela] = useState<Tela>("catalogo");
  const [enviando, setEnviando] = useState(false);
  const [pedido, setPedido] = useState<Pedido | null>(null);

  const produtos = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return PRODUTOS.filter((p) => {
      const naCategoria = categoria === "Todos" || p.categoria === categoria;
      const naBusca = !termo || p.nome.toLowerCase().includes(termo) || p.descricao.toLowerCase().includes(termo);
      return naCategoria && naBusca;
    });
  }, [categoria, busca]);

  async function confirmarPedido(dados: DadosCliente) {
    setEnviando(true);
    try {
      const novo = await enviarPedido(dados, montarItens(carrinho.itens));
      carrinho.limpar();
      setPedido(novo);
      setTela("acompanhamento");
      window.scrollTo({ top: 0 });
    } finally {
      setEnviando(false);
    }
  }

  if (tela === "acompanhamento" && pedido) {
    return (
      <main className="min-h-screen">
        <Acompanhamento pedido={pedido} aoNovoPedido={() => { setPedido(null); setTela("catalogo"); }} />
        <Rodape />
      </main>
    );
  }

  if (tela === "checkout") {
    return (
      <main className="min-h-screen">
        <Checkout
          itens={carrinho.itens}
          totalValor={carrinho.totalValor}
          enviando={enviando}
          aoVoltar={() => setTela("catalogo")}
          aoConfirmar={confirmarPedido}
        />
        <Rodape />
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-28">
      <Cabecalho />

      <div className="sticky top-0 z-30 border-b border-grafite/8 bg-nevoa/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-5 py-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-grafite/40" />
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar no cardápio..."
              className="campo py-2.5 pl-10"
              type="search"
            />
          </div>
          <div className="sem-scrollbar flex gap-2 overflow-x-auto">
            {CATEGORIAS.map((c) => (
              <button
                key={c}
                onClick={() => setCategoria(c)}
                className={`shrink-0 rounded-botao px-4 py-2 text-sm font-semibold transition ${
                  categoria === c ? "bg-grafite text-white" : "border border-grafite/12 bg-white text-grafite/70 hover:text-grafite"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-5xl px-5 pt-6">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-[28px]">Croquetes</h2>
            <p className="text-xs text-grafite/55">Congelados, prontos para fritar · peça e retire na loja</p>
          </div>
          <span className="badge shrink-0 bg-mostarda text-grafite">{produtos.length} opções</span>
        </div>

        {produtos.length === 0 ? (
          <div className="rounded-card border border-dashed border-grafite/15 bg-white py-16 text-center">
            <Search className="mx-auto size-8 text-grafite/20" />
            <p className="mt-2 text-sm text-grafite/50">Nenhum produto encontrado para “{busca}”.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {produtos.map((p) => (
              <ProdutoCard
                key={p.id}
                produto={p}
                quantidade={carrinho.quantidadeDe(p.id)}
                onAdicionar={() => carrinho.adicionar(p)}
                onMenos={() => carrinho.definirQuantidade(p.id, carrinho.quantidadeDe(p.id) - 1)}
              />
            ))}
          </div>
        )}
      </section>

      <Rodape />

      {carrinho.totalItens > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 p-3 sm:p-4">
          <button
            onClick={() => setCarrinhoAberto(true)}
            className="animar-sobe mx-auto flex w-full max-w-xl items-center gap-3 rounded-card bg-grafite p-2 pl-3 text-left text-white shadow-2xl shadow-grafite/40"
          >
            <span className="relative flex size-11 items-center justify-center rounded-botao bg-white/10">
              <ShoppingBag className="size-5" />
              <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-laranja text-[11px] font-bold text-grafite">
                {carrinho.totalItens}
              </span>
            </span>
            <span className="flex-1">
              <span className="block text-[11px] text-white/55">Total do pedido</span>
              <span className="preco block text-lg">{formatarPreco(carrinho.totalValor)}</span>
            </span>
            <span className="btn-primario px-5">
              Ver pedido <ArrowRight className="size-4" />
            </span>
          </button>
        </div>
      )}

      <Carrinho
        aberto={carrinhoAberto}
        itens={carrinho.itens}
        totalValor={carrinho.totalValor}
        aoFechar={() => setCarrinhoAberto(false)}
        onMais={(id) => carrinho.definirQuantidade(id, carrinho.quantidadeDe(id) + 1)}
        onMenos={(id) => carrinho.definirQuantidade(id, carrinho.quantidadeDe(id) - 1)}
        onRemover={carrinho.remover}
        aoFinalizar={() => { setCarrinhoAberto(false); setTela("checkout"); window.scrollTo({ top: 0 }); }}
      />
    </main>
  );
}
