const GRADE = [
  "OOOY....",
  "OWOP....",
  "OOOO....",
  "...PYP.O",
  "...OPOYP",
  "PPPPPYPY",
  "PWPYOPOO",
  "PPPOOPPW",
];

const CORES: Record<string, string> = { O: "#FF6B35", Y: "#FFB627", P: "#7B2D8E" };

export function IconeTobrocado({
  tema = "escuro",
  className,
}: {
  tema?: "claro" | "escuro";
  className?: string;
}) {
  const destaque = tema === "escuro" ? "#F8F9FA" : "#1D1B2B";
  return (
    <svg viewBox="0 0 480 480" className={className} aria-hidden="true">
      {GRADE.flatMap((linha, y) =>
        [...linha].map((c, x) =>
          c === "." ? null : (
            <rect
              key={`${x}-${y}`}
              x={x * 61}
              y={y * 61}
              width={53}
              height={53}
              rx={7}
              fill={c === "W" ? destaque : CORES[c]}
            />
          ),
        ),
      )}
      <path d="M270 190 L328 12 A190 190 0 0 1 472 132 Z" fill="#FF6B35" />
      <path d="M282 168 L322 50 A150 150 0 0 1 432 134 Z" fill="#FFB627" />
      <circle cx="362" cy="92" r="13" fill="#D62828" />
      <circle cx="396" cy="132" r="12" fill="#D62828" />
      <circle cx="338" cy="150" r="11" fill="#D62828" />
    </svg>
  );
}

export function LogoTobrocado({
  tema = "escuro",
  tamanho = "md",
  subtitulo = true,
}: {
  tema?: "claro" | "escuro";
  tamanho?: "sm" | "md";
  subtitulo?: boolean;
}) {
  const texto = tema === "escuro" ? "text-white" : "text-grafite";
  const sub = tema === "escuro" ? "text-white/55" : "text-grafite/55";
  return (
    <span className="inline-flex items-center gap-2.5">
      <IconeTobrocado tema={tema} className={tamanho === "sm" ? "size-7" : "size-10"} />
      <span className="flex flex-col leading-none">
        <span className={`font-display font-extrabold tracking-tight ${texto} ${tamanho === "sm" ? "text-base" : "text-xl"}`}>
          TôBROCADO
        </span>
        {subtitulo && (
          <span className={`mt-1 text-[9px] font-medium tracking-[0.28em] uppercase ${sub}`}>Cardápio digital</span>
        )}
      </span>
    </span>
  );
}
