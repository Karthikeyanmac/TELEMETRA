import Icon from "./Icon";

export const STAGES = [
  { id: "upload", label: "Upload video", icon: "upload" },
  { id: "frames", label: "Frames conversion", icon: "frames" },
  { id: "agent", label: "SOP AI Agent", icon: "bot", hero: true },
  { id: "sop", label: "Standard SOP", icon: "doc" },
];

export default function PipelineSteps({ activeStage }) {
  const activeIdx = STAGES.findIndex((s) => s.id === activeStage);
  return (
    <ol className="sop-pipeline" aria-label="SOP generation pipeline">
      {STAGES.map((s, i) => {
        const state = i < activeIdx ? "done" : i === activeIdx ? "active" : "idle";
        return (
          <li key={s.id} className={`sop-pipeline__item is-${state}`}>
            <span className={`sop-pipeline__node ${s.hero ? "is-hero" : ""}`}><Icon name={s.icon} size={s.hero ? 30 : 26} /></span>
            <span className="sop-pipeline__label">{s.label}</span>
            {i < STAGES.length - 1 && <span className="sop-pipeline__link" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
