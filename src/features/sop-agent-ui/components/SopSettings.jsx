const LANGUAGES = ["English", "Hindi", "Tamil", "Japanese", "Chinese", "German"];
const DETAIL = ["Brief", "Standard", "Detailed"];
const INCLUDE = [
  ["screenshots", "Step screenshots"],
  ["timestamps", "Timestamps"],
  ["safety", "Safety & PPE"],
  ["tools", "Tools & materials"],
  ["quality", "Quality checkpoints"],
];

export const DEFAULT_SETTINGS = {
  titleMode: "ai", title: "", language: "English", detail: "Standard",
  template: "Daikin Standard SOP",
  include: { screenshots: true, timestamps: true, safety: true, tools: false, quality: false },
};

export default function SopSettings({ value, onChange, templates, disabled }) {
  const set = (patch) => onChange({ ...value, ...patch });
  const toggle = (k) => set({ include: { ...value.include, [k]: !value.include[k] } });

  return (
    <section className="sop-settings" aria-label="SOP settings">
      <h2 className="sop-settings__heading">SOP settings</h2>

      <div className="sop-field">
        <div className="sop-field__row">
          <label htmlFor="sop-title">SOP title</label>
          <div className="sop-seg" role="group" aria-label="Title mode">
            <button type="button" className={value.titleMode === "ai" ? "is-on" : ""} aria-pressed={value.titleMode === "ai"} onClick={() => set({ titleMode: "ai" })}>AI suggested</button>
            <button type="button" className={value.titleMode === "manual" ? "is-on" : ""} aria-pressed={value.titleMode === "manual"} onClick={() => set({ titleMode: "manual" })}>Manual</button>
          </div>
        </div>
        <input id="sop-title" className="sop-input" disabled={disabled || value.titleMode === "ai"}
          placeholder={value.titleMode === "ai" ? "The agent will suggest a title from the video" : "Enter a title"}
          value={value.titleMode === "ai" ? "" : value.title} onChange={(e) => set({ title: e.target.value })} />
      </div>

      <div className="sop-grid-2">
        <div className="sop-field">
          <label htmlFor="sop-lang">Output language</label>
          <select id="sop-lang" className="sop-input" disabled={disabled} value={value.language} onChange={(e) => set({ language: e.target.value })}>
            {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div className="sop-field">
          <label htmlFor="sop-detail">Detail level</label>
          <select id="sop-detail" className="sop-input" disabled={disabled} value={value.detail} onChange={(e) => set({ detail: e.target.value })}>
            {DETAIL.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
      </div>

      <div className="sop-field">
        <label htmlFor="sop-template">SOP template</label>
        <select id="sop-template" className="sop-input" disabled={disabled} value={value.template} onChange={(e) => set({ template: e.target.value })}>
          {templates.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>

      <div className="sop-field">
        <span className="sop-field__label">Include in SOP</span>
        <div className="sop-chips">
          {INCLUDE.map(([k, label]) => (
            <button key={k} type="button" disabled={disabled} aria-pressed={value.include[k]}
              className={`sop-chip ${value.include[k] ? "is-on" : ""}`} onClick={() => toggle(k)}>{label}</button>
          ))}
        </div>
      </div>
    </section>
  );
}
