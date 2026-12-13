import Icon from "./Icon";

const LABEL = {
  upload: "Uploading video",
  frames: "Converting video to frames",
  agent: "SOP AI Agent is writing the steps",
  sop: "Finalising the SOP",
};

export default function JobStatus({ phase, stage, progress, error, onRetry }) {
  if (phase === "error")
    return (
      <div className="sop-status is-error" role="alert">
        <p>{error}</p>
        <button type="button" className="sop-btn sop-btn--ghost" onClick={onRetry}>Try again</button>
      </div>
    );
  return (
    <div className="sop-status" role="status" aria-live="polite">
      <p><Icon name="sparkle" size={16} /> {LABEL[stage] ?? "Working"}{progress ? ` · ${progress}%` : ""}</p>
      <div className="sop-bar"><span style={{ width: `${Math.max(progress, 4)}%` }} /></div>
    </div>
  );
}
