import Link from "next/link";
import { GAMES } from "@/lib/data";
import { MiniCard } from "@/components/home/mini-card";
import { SectionHead } from "@/components/home/section-head";

// Contenido de la sección `// 02`; la página lo envuelve en <Reveal>.
export function GamesSection() {
  return (
    <>
      <SectionHead kicker="// 02" title="JUEGOS DISPONIBLES AHORA" color="cyan" />
      <div className="mini-rail">
        {GAMES.slice(0, 6).map((g) => (
          <MiniCard key={g.id} game={g} />
        ))}
      </div>
      <div style={{ textAlign: "center", marginTop: 24 }}>
        <Link href="/biblioteca" className="btn lg">
          VER TODOS LOS JUEGOS →
        </Link>
      </div>
    </>
  );
}
