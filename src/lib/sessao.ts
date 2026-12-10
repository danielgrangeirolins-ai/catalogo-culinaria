// Sessão da equipe (painel e cozinha).
// O cookie guarda só "quem é" e "até quando vale", assinado com HMAC-SHA256.
// Sem a chave SESSAO_SEGREDO (que fica só no servidor) ninguém consegue
// fabricar ou alterar o cookie: a assinatura deixa de bater e o acesso é negado.
// Usa a Web Crypto, que funciona tanto no proxy quanto nas páginas do servidor.

export const COOKIE_SESSAO = "tb_sessao";
export const DURACAO_SESSAO_SEG = 60 * 60 * 12; // 12 horas

type DadosSessao = { usuario: string; expira: number };

const codificador = new TextEncoder();

function paraBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function deBase64Url(texto: string): Uint8Array {
  const b64 = texto.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function segredo(): string | null {
  const s = process.env.SESSAO_SEGREDO;
  // Segredo curto = fácil de adivinhar. Sem segredo válido, ninguém entra (falha fechada).
  return s && s.length >= 32 ? s : null;
}

async function chave(s: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", codificador.encode(s), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

export async function criarSessao(usuario: string): Promise<string> {
  const s = segredo();
  if (!s) throw new Error("SESSAO_SEGREDO ausente ou curto demais (mínimo 32 caracteres).");
  const dados: DadosSessao = { usuario, expira: Math.floor(Date.now() / 1000) + DURACAO_SESSAO_SEG };
  const corpo = paraBase64Url(codificador.encode(JSON.stringify(dados)));
  const assinatura = await crypto.subtle.sign("HMAC", await chave(s), codificador.encode(corpo));
  return `${corpo}.${paraBase64Url(new Uint8Array(assinatura))}`;
}

export async function lerSessao(token: string | undefined): Promise<DadosSessao | null> {
  const s = segredo();
  if (!s || !token) return null;
  const [corpo, assinatura, sobra] = token.split(".");
  if (!corpo || !assinatura || sobra !== undefined) return null;
  try {
    // verify compara em tempo constante (não dá pista por tempo de resposta).
    const valida = await crypto.subtle.verify(
      "HMAC",
      await chave(s),
      deBase64Url(assinatura) as BufferSource,
      codificador.encode(corpo),
    );
    if (!valida) return null;
    const dados = JSON.parse(new TextDecoder().decode(deBase64Url(corpo))) as DadosSessao;
    if (typeof dados.usuario !== "string" || typeof dados.expira !== "number") return null;
    if (dados.expira < Math.floor(Date.now() / 1000)) return null;
    return dados;
  } catch {
    return null;
  }
}
