// Funções simples de formatação, usadas em várias telas.

/** 23.9 -> "R$ 23,90" */
export function formatarPreco(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Mantém só os dígitos de um telefone digitado pelo cliente. */
export function apenasDigitos(texto: string): string {
  return texto.replace(/\D/g, "");
}

export const LIMITE_NOME = 60;
export const LIMITE_OBS = 140;

/** Junta quebras de linha e espaços repetidos e corta no tamanho máximo. */
export function limparTexto(texto: string, max: number): string {
  return texto.replace(/\s+/g, " ").trim().slice(0, max);
}

/** "69999358744" -> "(69) 99935-8744" (só para exibir bonito). */
export function formatarTelefone(digitos: string): string {
  const d = apenasDigitos(digitos).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
