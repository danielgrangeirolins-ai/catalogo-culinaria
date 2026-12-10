// Gera o hash da senha do painel para colocar em PAINEL_SENHA_HASH.
// Uso: node scripts/gerar-senha.mjs "minha senha forte"
import { randomBytes, scryptSync } from "node:crypto";

const senha = process.argv[2];
if (!senha || senha.length < 10) {
  console.error('Informe uma senha com pelo menos 10 caracteres: node scripts/gerar-senha.mjs "minha senha"');
  process.exit(1);
}
const sal = randomBytes(16);
const hash = scryptSync(senha, sal, 64);
console.log(`scrypt:${sal.toString("base64")}:${hash.toString("base64")}`);
