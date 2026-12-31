import Link from "next/link";

// Contenido del CTA final; la página lo envuelve en <Reveal className="home-final">.
export function FinalCtaSection() {
  return (
    <>
      <h2 className="final-title pixel">¿LISTO PARA JUGAR?</h2>
      <Link href="/biblioteca" className="btn xl pulse final-cta">
        INSERTAR MONEDA →
      </Link>
      <div className="final-tag">
        Gratis. Sin registro obligatorio. Empieza en segundos.
      </div>
    </>
  );
}
