// ===== PEDIDOS =====
// Esta é a "costura" com o back-end do Douglas.
// Hoje tudo é simulado no próprio navegador (localStorage) para o front funcionar
// sozinho. Quando a API existir, trocamos só o corpo das funções abaixo:
//   - enviarPedido  -> POST  /api/pedidos
//   - buscarPedido  -> GET   /api/pedidos/:id
// As telas não mudam, porque elas usam os tipos Pedido / StatusPedido.

import type { Produto } from "./produtos";

export type ItemPedido = {
  produtoId: string;
  nome: string;
  precoUnitario: number;
  quantidade: number;
};

export type DadosCliente = {
  nome: string;
  telefone: string; // só dígitos
  observacao?: string;
};

// Andamento que a cozinha atualiza. A tela de acompanhamento mostra cada etapa.
export type StatusPedido = "recebido" | "preparando" | "pronto" | "retirado";

export const ETAPAS: { status: StatusPedido; titulo: string; descricao: string }[] = [
  { status: "recebido", titulo: "Pedido recebido", descricao: "A loja recebeu seu pedido." },
  { status: "preparando", titulo: "Preparando", descricao: "Estamos separando e fritando os croquetes." },
  { status: "pronto", titulo: "Pronto para retirada", descricao: "Pode vir buscar! 🎉" },
  { status: "retirado", titulo: "Retirado", descricao: "Pedido entregue. Bom apetite!" },
];

export type Pedido = {
  id: string;
  cliente: DadosCliente;
  itens: ItemPedido[];
  total: number;
  status: StatusPedido;
  criadoEm: string; // ISO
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
  } catch {
    // navegador bloqueando armazenamento: segue sem salvar
  }
}

/** Monta os itens do pedido a partir do carrinho. */
export function montarItens(carrinho: { produto: Produto; quantidade: number }[]): ItemPedido[] {
  return carrinho.map((i) => ({
    produtoId: i.produto.id,
    nome: i.produto.nome,
    precoUnitario: i.produto.preco,
    quantidade: i.quantidade,
  }));
}

/**
 * Envia o pedido. HOJE: cria localmente e devolve.
 * DEPOIS: trocar por `await fetch('/api/pedidos', { method: 'POST', body: ... })`.
 */
export async function enviarPedido(cliente: DadosCliente, itens: ItemPedido[]): Promise<Pedido> {
  const total = itens.reduce((s, i) => s + i.precoUnitario * i.quantidade, 0);
  const id = gerarCodigo();
  const pedido: Pedido = { id, cliente, itens, total, status: "recebido", criadoEm: new Date().toISOString() };

  const todos = lerTodos();
  todos[id] = pedido;
  salvarTodos(todos);
  return pedido;
}

/** Busca um pedido pelo código. DEPOIS: GET /api/pedidos/:id. */
export function buscarPedido(id: string): Pedido | null {
  return lerTodos()[id] ?? null;
}

/**
 * SIMULAÇÃO (só para demonstrar o acompanhamento sem a API):
 * avança o status com base no tempo desde a criação do pedido.
 * Quando a API existir, o status virá de verdade da cozinha e isto some.
 */
export function statusSimulado(pedido: Pedido): StatusPedido {
  const segundos = (Date.now() - new Date(pedido.criadoEm).getTime()) / 1000;
  if (segundos < 15) return "recebido";
  if (segundos < 40) return "preparando";
  return "pronto";
}

// Código curto e fácil de ditar no balcão, ex.: "CP-7F3K".
function gerarCodigo(): string {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 4; i++) s += letras[Math.floor(Math.random() * letras.length)];
  return `CP-${s}`;
}

/** Mensagem de WhatsApp com o resumo (canal atual da loja + confirmação). */
export function mensagemWhatsApp(pedido: Pedido): string {
  const linhas = pedido.itens.map((i) => `• ${i.quantidade}x ${i.nome}`);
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
