import type { AccentColor } from "@/lib/data";

export function SectionHead({
  kicker,
  title,
  color,
}: {
  kicker: string;
  title: string;
  color: AccentColor;
}) {
  return (
    <div className="section-head">
      <div className={"kicker pixel neon-" + color}>{kicker}</div>
      <h2 className="section-title">{title}</h2>
      <div className="section-rule"></div>
    </div>
  );
}
