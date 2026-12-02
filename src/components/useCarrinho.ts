"use client";

import { useEffect, useRef, useState } from "react";
import { PRODUTOS, type Produto } from "@/lib/produtos";

export type ItemCarrinho = { produto: Produto; quantidade: number };

const CHAVE = "culinaria-carrinho-v1";

/**
 * Carrinho do catálogo:
 * - guarda { produto, quantidade }
 * - salva no navegador (localStorage) para não se perder se o cliente sair da página
 * - ao recarregar, só guarda id + quantidade e busca o produto atual (preço sempre atual)
 */
export function useCarrinho() {
  const [itens, setItens] = useState<ItemCarrinho[]>([]);
  const primeiraGravacao = useRef(true);

  // Recupera o carrinho salvo quando a página abre.
  useEffect(() => {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? "[]") as { id: string; quantidade: number }[];
      const recuperado = salvo.flatMap(({ id, quantidade }) => {
        const produto = PRODUTOS.find((p) => p.id === id);
        if (!produto || !produto.disponivel || !Number.isFinite(quantidade) || quantidade < 1) return [];
        return [{ produto, quantidade: Math.floor(quantidade) }];
      });
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setItens(recuperado);
    } catch {
      // sem carrinho salvo ou navegador bloqueando: começa vazio
    }
  }, []);

  // Salva sempre que o carrinho muda (pula a 1ª vez para não apagar o salvo).
  useEffect(() => {
    if (primeiraGravacao.current) {
      primeiraGravacao.current = false;
      return;
    }
    try {
      localStorage.setItem(CHAVE, JSON.stringify(itens.map((i) => ({ id: i.produto.id, quantidade: i.quantidade }))));
    } catch {
      // navegador bloqueando: funciona sem salvar
    }
  }, [itens]);

  function adicionar(produto: Produto, quantidade = 1) {
    setItens((lista) => {
      const existe = lista.find((i) => i.produto.id === produto.id);
      if (existe) {
        return lista.map((i) => (i.produto.id === produto.id ? { ...i, quantidade: i.quantidade + quantidade } : i));
      }
      return [...lista, { produto, quantidade }];
    });
  }

  function definirQuantidade(id: string, quantidade: number) {
    setItens((lista) =>
      lista.map((i) => (i.produto.id === id ? { ...i, quantidade } : i)).filter((i) => i.quantidade > 0),
    );
  }

  function remover(id: string) {
    setItens((lista) => lista.filter((i) => i.produto.id !== id));
  }

  function limpar() {
    setItens([]);
  }

  const totalItens = itens.reduce((s, i) => s + i.quantidade, 0);
  const totalValor = itens.reduce((s, i) => s + i.quantidade * i.produto.preco, 0);
  const quantidadeDe = (id: string) => itens.find((i) => i.produto.id === id)?.quantidade ?? 0;

  return { itens, adicionar, definirQuantidade, remover, limpar, totalItens, totalValor, quantidadeDe };
}
