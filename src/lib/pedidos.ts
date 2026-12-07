// ===== PEDIDOS =====
// Esta é a "costura" com o back-end do Douglas.
// Hoje tudo é simulado no próprio navegador (localStorage) para o front funcionar
// sozinho. Quando a API existir, trocamos só o corpo das funções abaixo.

import type { Produto } from "./produtos";

export type ItemPedido = {
  produtoId: string;
  nome: string;
  precoUnitario: number;
  quantidade: number;
  subtotal: number;
};

export type DadosCliente = {
  nome: string;
  telefone: string;
  observacao?: string;
};

export type StatusPedido = "recebido" | "preparando" | "pronto" | "retirado";
export type OrigemPedido = "online" | "local";

export const ETAPAS: { id: StatusPedido; nome: string; descricao: string }[] = [
  { id: "recebido", nome: "Pedido recebido", descricao: "A loja recebeu seu pedido." },
  { id: "preparando", nome: "Preparando", descricao: "Estamos separando e fritando os croquetes." },
  { id: "pronto", nome: "Pronto para retirada", descricao: "Pode vir buscar!" },
];

export type Pedido = {
  id: string;
  cliente: DadosCliente;
  itens: ItemPedido[];
  total: number;
  status: StatusPedido;
  origem: OrigemPedido;
  criadoEm: string;
};

const CHAVE = "culinaria-pedidos-v1";

function lerTodos(): Record<string, Pedido> {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) ?? "{}");
  } catch {
    return {};
  }
}

function salvarTodos(pedidos: Record<string, Pedido>) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(pedidos));
  } catch {}
}

export function montarItens(carrinho: { produto: Produto; quantidade: number }[]): ItemPedido[] {
  return carrinho.map((i) => ({
    produtoId: i.produto.id,
    nome: i.produto.nome,
    precoUnitario: i.produto.preco,
    quantidade: i.quantidade,
    subtotal: i.produto.preco * i.quantidade,
  }));
}

export async function enviarPedido(cliente: DadosCliente, itens: ItemPedido[], origem: OrigemPedido = "online"): Promise<Pedido> {
  const total = itens.reduce((s, i) => s + i.subtotal, 0);
  const id = gerarCodigo();
  const pedido: Pedido = { id, cliente, itens, total, status: "recebido", origem, criadoEm: new Date().toISOString() };
  const todos = lerTodos();
  todos[id] = pedido;
  salvarTodos(todos);
  return pedido;
}

export function buscarPedido(id: string): Pedido | null {
  return lerTodos()[id] ?? null;
}

export function buscarTodosPedidos(): Pedido[] {
  const todos = lerTodos();
  return Object.values(todos).sort((a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime());
}

export function atualizarStatus(id: string, novoStatus: StatusPedido) {
  const todos = lerTodos();
  if (todos[id]) {
    todos[id].status = novoStatus;
    salvarTodos(todos);
  }
}

export function removerPedido(id: string) {
  const todos = lerTodos();
  delete todos[id];
  salvarTodos(todos);
}

function gerarCodigo(): string {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 4; i++) s += letras[Math.floor(Math.random() * letras.length)];
  return `CP-${s}`;
}

export function mensagemWhatsApp(pedido: Pedido): string {
  const linhas = pedido.itens.map((i) => `${i.quantidade}x ${i.nome}`);
  return [
    `*Pedido ${pedido.id}* — retirada`,
    `Cliente: ${pedido.cliente.nome}`,
    "",
    ...linhas,
    "",
    `Total: ${pedido.total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}`,
    pedido.cliente.observacao ? `Obs.: ${pedido.cliente.observacao}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
