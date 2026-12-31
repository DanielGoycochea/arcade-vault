import Link from "next/link";
import { HOME_FAQ } from "@/lib/data";
import { SectionHead } from "@/components/home/section-head";

const PERKS = [
  "Acceso a todos los juegos",
  "Ranking global y salón de la fama",
  "Sin anuncios entre partidas",
  "Guarda tus puntuaciones",
  "Nuevos juegos cada mes",
  "Funciona en cualquier navegador",
];

// Contenido de la sección `// 04`; la página lo envuelve en <Reveal>.
export function PricingSection() {
  return (
    <>
      <SectionHead kicker="// 04" title="PRECIOS" color="green" />
      <div className="pricing-grid">
        <div className="price-card">
          <div className="pc-label pixel">PLAN ÚNICO</div>
          <div className="pc-name pixel">JUGADOR VAULT</div>
          <div className="pc-amount">
            <span className="pc-amount-n">$0</span>
            <span className="pc-amount-u">/ SIEMPRE</span>
          </div>
          <div className="pc-tag">SIN TRUCOS · SIN LETRA PEQUEÑA</div>
          <ul className="pc-list">
            {PERKS.map((p) => (
              <li key={p}>✔ {p}</li>
            ))}
          </ul>
          <Link href="/acceso" className="btn xl pulse" style={{ width: "100%" }}>
            EMPEZAR GRATIS →
          </Link>
          <div className="pc-foot">No pedimos tarjeta. Nunca lo haremos.</div>
          <div className="pc-stamp pixel">
            FREE
            <br />
            PLAY
          </div>
        </div>

        <div className="pricing-faq">
          {HOME_FAQ.map((f) => (
            <div key={f.q} className="faq-item">
              <div className="faq-q pixel">{f.q}</div>
              <div className="faq-a">{f.a}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
