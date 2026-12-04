"use client";

import { useMemo, useState } from "react";
import { Search, ShoppingBag } from "lucide-react";
import { CATEGORIAS, PRODUTOS } from "@/lib/produtos";
import { formatarPreco } from "@/lib/formato";
import { enviarPedido, montarItens, type DadosCliente, type Pedido } from "@/lib/pedidos";
import { useCarrinho } from "@/components/useCarrinho";
import { Cabecalho } from "@/components/Cabecalho";
import { ProdutoCard } from "@/components/ProdutoCard";
import { Carrinho } from "@/components/Carrinho";
import { Checkout } from "@/components/Checkout";
import { Acompanhamento } from "@/components/Acompanhamento";

type Tela = "catalogo" | "checkout" | "acompanhamento";

export default function Pagina() {
  const carrinho = useCarrinho();
  const [categoria, setCategoria] = useState<string>("Todos");
  const [busca, setBusca] = useState("");
  const [carrinhoAberto, setCarrinhoAberto] = useState(false);
  const [tela, setTela] = useState<Tela>("catalogo");
  const [enviando, setEnviando] = useState(false);
  const [pedido, setPedido] = useState<Pedido | null>(null);

  // Filtro por categoria + busca (nome ou descrição).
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
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-28">
      <Cabecalho />

      {/* Busca + categorias (ficam grudadas no topo ao rolar) */}
      <div className="sticky top-0 z-30 border-b border-black/5 bg-creme-50/95 backdrop-blur">
        <div className="mx-auto max-w-5xl px-5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-black/35" />
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar croquete..."
              className="campo py-2.5 pl-9"
              type="search"
            />
          </div>
          <div className="sem-scrollbar mt-3 flex gap-2 overflow-x-auto">
            {CATEGORIAS.map((c) => (
              <button
                key={c}
                onClick={() => setCategoria(c)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  categoria === c ? "bg-verde-700 text-creme-50" : "bg-white text-verde-800 border border-black/10"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grade de produtos */}
      <section className="mx-auto max-w-5xl px-5 py-5">
        {produtos.length === 0 ? (
          <p className="py-16 text-center text-sm text-black/50">Nenhum produto encontrado.</p>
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

      {/* Barra fixa embaixo com o total e botão do carrinho */}
      {carrinho.totalItens > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-black/10 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3">
            <div>
              <p className="font-serif text-xl font-bold text-verde-800">{formatarPreco(carrinho.totalValor)}</p>
              <p className="text-xs text-black/55">{carrinho.totalItens} {carrinho.totalItens === 1 ? "item" : "itens"}</p>
            </div>
            <button onClick={() => setCarrinhoAberto(true)} className="btn-ouro flex-1 py-3.5 text-base sm:flex-none sm:px-10">
              <ShoppingBag className="size-5" /> Ver pedido
            </button>
          </div>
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
