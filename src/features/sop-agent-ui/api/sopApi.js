// All backend calls for the SOP agent live here. If your existing backend uses
// different routes or field names, change them in this file only.
const BASE = import.meta.env?.VITE_API_BASE_URL ?? "";

const ENDPOINTS = {
  generate: `${BASE}/api/sop/generate`,        // POST multipart -> { jobId }
  sample: `${BASE}/api/sop/generate-sample`,    // POST json      -> { jobId }
  job: (id) => `${BASE}/api/sop/jobs/${id}`,    // GET -> { status, stage, progress, result?, error? }
  templates: `${BASE}/api/sop/templates`,       // GET -> [{ id, name }]
};

const authHeaders = () => {
  const token = localStorage.getItem("token"); // reuse your app's auth if any
  return token ? { Authorization: `Bearer ${token}` } : {};
};

async function json(res) {
  if (!res.ok) throw new Error((await res.text().catch(() => "")) || `Request failed (${res.status})`);
  return res.json();
}

export const sopApi = {
  templates: () => fetch(ENDPOINTS.templates, { headers: authHeaders() }).then(json),

  // XHR so we can report upload progress.
  generate({ file, settings }, onUploadProgress) {
    return new Promise((resolve, reject) => {
      const form = new FormData();
      form.append("video", file);
      form.append("settings", JSON.stringify(settings));
      const xhr = new XMLHttpRequest();
      xhr.open("POST", ENDPOINTS.generate);
      Object.entries(authHeaders()).forEach(([k, v]) => xhr.setRequestHeader(k, v));
      xhr.upload.onprogress = (e) => e.lengthComputable && onUploadProgress?.(Math.round((e.loaded / e.total) * 100));
      xhr.onload = () =>
        xhr.status >= 200 && xhr.status < 300
          ? resolve(JSON.parse(xhr.responseText))
          : reject(new Error(xhr.responseText || `Upload failed (${xhr.status})`));
      xhr.onerror = () => reject(new Error("Network error while uploading"));
      xhr.send(form);
    });
  },

  generateSample: (settings) =>
    fetch(ENDPOINTS.sample, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ settings }),
    }).then(json),

  job: (id) => fetch(ENDPOINTS.job(id), { headers: authHeaders() }).then(json),
};
