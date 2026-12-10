import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_SESSAO, lerSessao } from "./sessao";

// Segunda tranca (além do proxy): cada área da equipe confere a sessão de novo no servidor.
// Se um dia o proxy for mexido por engano, as telas continuam fechadas.
export async function exigirSessao(volta: "/painel" | "/cozinha") {
  const sessao = await lerSessao((await cookies()).get(COOKIE_SESSAO)?.value);
  if (!sessao) redirect(volta === "/cozinha" ? "/entrar?volta=/cozinha" : "/entrar");
  return sessao;
}
