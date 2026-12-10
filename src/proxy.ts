import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESSAO, lerSessao } from "@/lib/sessao";

// Porteiro: roda no servidor ANTES de qualquer tela da equipe carregar.
// Sem sessão válida, /painel e /cozinha nem chegam a ser enviados ao navegador.
export async function proxy(req: NextRequest) {
  const sessao = await lerSessao(req.cookies.get(COOKIE_SESSAO)?.value);
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/entrar")) {
    // Já logado? Não precisa ver o login de novo.
    return sessao ? NextResponse.redirect(new URL("/painel", req.url)) : NextResponse.next();
  }

  if (!sessao) {
    const login = new URL("/entrar", req.url);
    if (pathname.startsWith("/cozinha")) login.searchParams.set("volta", "/cozinha");
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/painel/:path*", "/cozinha/:path*", "/entrar"],
};
