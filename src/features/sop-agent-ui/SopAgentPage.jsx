import { useCallback, useEffect, useMemo, useState } from "react";
import PipelineSteps from "./components/PipelineSteps";
import VideoDropzone from "./components/VideoDropzone";
import SopSettings, { DEFAULT_SETTINGS } from "./components/SopSettings";
import { jsPDF } from "jspdf";
import JobStatus from "./components/JobStatus";
import { useSopJob } from "./hooks/useSopJob";
import { sopApi } from "./api/sopApi";
import "./sop-agent.css";

const FALLBACK_TEMPLATES = ["Daikin Standard SOP"];

/**
 * Props (all optional):
 *  userName      – for the greeting
 *  onSopCreated  – called with the finished SOP so the sidebar "SOP History" can refresh
 *  onOpenSop     – called with the SOP when the user clicks "Open SOP"
 */
export default function SopAgentPage({ userName = "", onSopCreated, onOpenSop }) {
  const [file, setFile] = useState(null);
  const [useSample, setUseSample] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [templates, setTemplates] = useState(FALLBACK_TEMPLATES);

  const job = useSopJob({ onComplete: onSopCreated });
  const busy = job.phase === "uploading" || job.phase === "processing";

  useEffect(() => {
    sopApi.templates().then((t) => t?.length && setTemplates(t.map((x) => x.name ?? x))).catch(() => {});
  }, []);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    return h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening";
  }, []);

  const hasInput = !!file || useSample;
  const submit = useCallback(() => job.start({ file, settings, sample: useSample && !file }), [job, file, settings, useSample]);
  const clearAll = () => { job.reset(); setFile(null); setUseSample(false); };
  const downloadSOP = () => {
  const doc = new jsPDF();

  const result = job.result;

  doc.setFontSize(20);
  doc.text("TELEMETRA - Standard Operating Procedure", 15, 20);

  doc.setFontSize(14);
  doc.text(result.title || "Generated SOP", 15, 35);

  doc.setFontSize(11);
  doc.text(`Source Video: ${result.sourceVideo || "N/A"}`, 15, 45);

  let y = 60;

  result.steps?.forEach((step) => {
    if (y > 260) {
      doc.addPage();
      y = 20;
    }

    doc.setFontSize(13);
    doc.text(`Step ${step.step}: ${step.title}`, 15, y);
    y += 8;

    doc.setFontSize(10);
    const lines = doc.splitTextToSize(step.description || "", 175);
    doc.text(lines, 15, y);
    y += lines.length * 6 + 5;

    doc.text(`Timestamp: ${step.timestamp || "N/A"}`, 15, y);
    y += 12;
  });

  doc.save("TELEMETRA-SOP.pdf");
};
  const activeStage = job.phase === "idle" ? (hasInput ? "upload" : null) : job.phase === "done" ? "sop" : job.stage;

  return (
    <main className="sop-agent">
      <header className="sop-hero">
        <h1>Welcome to Telemetra SOP AI Agent</h1>
        <p className="sop-hero__greet">{greeting}{userName && <>, <strong>{userName}</strong></>}.</p>
        <p className="sop-hero__sub">
  From Video to Knowledge.
  Transform process videos into structured Standard Operating Procedures.
</p>
      </header>

      <PipelineSteps activeStage={activeStage} />

      <div className="sop-panel">
        <VideoDropzone
          file={file}
          disabled={busy}
          onFile={(f) => { setFile(f); setUseSample(false); }}
          onSample={() => { setUseSample(true); setFile(null); }}
        />
        <SopSettings value={settings} onChange={setSettings} templates={templates} disabled={busy} />
      </div>

      <div className="sop-footer">
        {useSample && !file && <span className="sop-footer__note">Sample video selected</span>}
        {job.phase !== "idle" && job.phase !== "done" && (
          <JobStatus {...job} onRetry={submit} />
        )}
        {job.phase === "done" && (
          <div className="sop-status is-done" role="status">
            <p>Your SOP is ready.</p>
            <div className="sop-footer__btns">
            <button
  type="button"
  className="sop-btn sop-btn--primary"
  onClick={downloadSOP}
>
  Download SOP (PDF)
</button>
              {onOpenSop && <button type="button" className="sop-btn sop-btn--primary" onClick={() => onOpenSop(job.result)}>Open SOP</button>}
              <button type="button" className="sop-btn sop-btn--ghost" onClick={clearAll}>Create another</button>
            </div>
          </div>
        )}
        {(job.phase === "idle" || job.phase === "error") && (
          <button type="button" className="sop-btn sop-btn--primary sop-btn--lg" disabled={!hasInput || busy} onClick={submit}>Generate SOP</button>
        )}
      </div>
    </main>
  );
}
