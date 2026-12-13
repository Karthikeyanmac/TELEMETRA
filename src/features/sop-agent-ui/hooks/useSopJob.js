
import { useCallback, useEffect, useRef, useState } from "react";
import { sopApi } from "../api/sopApi";

export function useSopJob({ onComplete } = {}) {
  const [state, setState] = useState({
    phase: "idle",
    stage: null,
    progress: 0,
    result: null,
    error: null,
  });

  const timer = useRef(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;

    return () => {
      alive.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  const poll = useCallback((jobId) => {
    const tick = async () => {
      try {
        const j = await sopApi.job(jobId);

        if (!alive.current) return;

        if (j.status === "failed") {
          setState((s) => ({
            ...s,
            phase: "error",
            error: j.error || "Generation failed",
          }));
          return;
        }

        if (j.status === "completed") {
          const result = j.result;

          setState({
            phase: "done",
            stage: "sop",
            progress: 100,
            result,
            error: null,
          });

          onComplete?.(result);
          return;
        }

        setState((s) => ({
          ...s,
          phase: "processing",
          stage: j.stage ?? s.stage,
          progress: j.progress ?? s.progress,
        }));

        timer.current = setTimeout(tick, 2000);

      } catch (e) {
        if (alive.current) {
          setState((s) => ({
            ...s,
            phase: "error",
            error: e.message,
          }));
        }
      }
    };

    tick();
  }, [onComplete]);

  const start = useCallback(async ({ file, settings, sample }) => {
    clearTimeout(timer.current);

    setState({
      phase: "uploading",
      stage: "upload",
      progress: 0,
      result: null,
      error: null,
    });

    try {
      const response = sample
        ? await sopApi.generateSample(settings)
        : await sopApi.generate(
            { file, settings },
            (p) => setState((s) => ({ ...s, progress: p }))
          );

      if (!response?.jobId) {
        throw new Error("Backend did not return a job ID");
      }

      if (!alive.current) return;

      setState((s) => ({
        ...s,
        phase: "processing",
        stage: "frames",
        progress: 0,
      }));

      poll(response.jobId);

    } catch (e) {
      if (alive.current) {
        setState((s) => ({
          ...s,
          phase: "error",
          error: e.message,
        }));
      }
    }
  }, [poll]);

  const reset = useCallback(() => {
    clearTimeout(timer.current);

    setState({
      phase: "idle",
      stage: null,
      progress: 0,
      result: null,
      error: null,
    });
  }, []);

  return { ...state, start, reset };
}
