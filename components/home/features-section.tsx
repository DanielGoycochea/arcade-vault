import { HOME_FEATURES } from "@/lib/data";
import { FeatureIcon } from "@/components/home/feature-icon";
import { SectionHead } from "@/components/home/section-head";

// Contenido de la sección `// 01`; la página lo envuelve en <Reveal>.
export function FeaturesSection() {
  return (
    <>
      <SectionHead kicker="// 01" title="¿POR QUÉ ARCADE VAULT?" color="magenta" />
      <div className="feature-grid">
        {HOME_FEATURES.map((f, i) => (
          <div
            key={f.title}
            className={"feature-card " + f.color}
            style={{ transitionDelay: i * 80 + "ms" }}
          >
            <FeatureIcon kind={f.icon} />
            <div className="ft-title pixel">{f.title}</div>
            <div className="ft-desc">{f.desc}</div>
          </div>
        ))}
      </div>
    </>
  );
}
