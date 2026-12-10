// Só roda no servidor (usa node:crypto).
import { scryptSync, timingSafeEqual } from "node:crypto";

// A senha nunca fica salva "em texto". Guardamos só o hash (scrypt + sal aleatório).
// Formato: scrypt:<sal em base64>:<hash em base64>
// Para gerar: node scripts/gerar-senha.mjs "sua senha"

export function conferirSenha(senha: string, guardado: string | undefined): boolean {
  if (!guardado) return false;
  const [tipo, salB64, hashB64] = guardado.split(":");
  if (tipo !== "scrypt" || !salB64 || !hashB64) return false;
  const esperado = Buffer.from(hashB64, "base64");
  if (esperado.length !== 64) return false; // hash vazio/cortado nunca libera acesso
  const calculado = scryptSync(senha, Buffer.from(salB64, "base64"), esperado.length);
  return calculado.length === esperado.length && timingSafeEqual(calculado, esperado);
}
