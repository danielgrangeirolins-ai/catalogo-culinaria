import { LogOut } from "lucide-react";
import { sair } from "@/app/entrar/acoes";

export function BotaoSair() {
  return (
    <form action={sair}>
      <button
        type="submit"
        className="flex items-center gap-2 rounded-botao bg-white/10 px-3 py-2 text-sm text-white/80 hover:bg-alerta/80 hover:text-white"
      >
        <LogOut className="size-4" /> <span className="hidden sm:inline">Sair</span>
      </button>
    </form>
  );
}
