import { useRef, useState } from "react";
import Icon from "./Icon";

const ACCEPT = ".mp4,.mov,.avi,.mkv,video/*";
const MAX_BYTES = 2 * 1024 ** 3;
const MAX_SECONDS = 6 * 60;

const readDuration = (file) =>
  new Promise((resolve) => {
    const v = document.createElement("video");
    const url = URL.createObjectURL(file);
    v.preload = "metadata";
    v.onloadedmetadata = () => { URL.revokeObjectURL(url); resolve(v.duration); };
    v.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
    v.src = url;
  });

const fmtSize = (b) => (b > 1024 ** 3 ? `${(b / 1024 ** 3).toFixed(2)} GB` : `${(b / 1024 ** 2).toFixed(1)} MB`);

export default function VideoDropzone({ file, onFile, onSample, disabled }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");

  const accept = async (f) => {
    setError("");
    if (!f) return;
    if (!/\.(mp4|mov|avi|mkv)$/i.test(f.name)) return setError("Use an MP4, MOV, AVI or MKV file.");
    if (f.size > MAX_BYTES) return setError("The file is larger than 2 GB.");
    const d = await readDuration(f);
    if (d && d > MAX_SECONDS) return setError("The video is longer than 6 minutes.");
    onFile(f);
  };

  return (
    <div
      className={`sop-drop ${over ? "is-over" : ""} ${file ? "has-file" : ""}`}
      onDragOver={(e) => { e.preventDefault(); !disabled && setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); !disabled && accept(e.dataTransfer.files?.[0]); }}
    >
      <input ref={input} type="file" accept={ACCEPT} hidden onChange={(e) => { accept(e.target.files?.[0]); e.target.value = ""; }} />
      <span className="sop-drop__icon"><Icon name={file ? "video" : "upload"} size={28} /></span>

      {file ? (
        <>
          <p className="sop-drop__title">{file.name}</p>
          <p className="sop-drop__hint">{fmtSize(file.size)}</p>
          <div className="sop-drop__actions">
            <button type="button" className="sop-btn sop-btn--ghost" disabled={disabled} onClick={() => onFile(null)}>Remove video</button>
          </div>
        </>
      ) : (
        <>
          <p className="sop-drop__title">Drag &amp; drop your process video</p>
          <p className="sop-drop__hint">MP4, MOV, AVI, MKV · up to 2 GB · max 6 min</p>
          <div className="sop-drop__actions">
            <button type="button" className="sop-btn sop-btn--primary" disabled={disabled} onClick={() => input.current?.click()}>Browse files</button>
            <button type="button" className="sop-btn sop-btn--link" disabled={disabled} onClick={onSample}>Use sample video</button>
          </div>
        </>
      )}
      {error && <p className="sop-drop__error" role="alert">{error}</p>}
    </div>
  );
}
