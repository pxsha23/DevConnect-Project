import { useEffect, useState, useCallback } from "react";

const CLIENT_TIMEOUT_MS = 15000;
const SPINNER_DELAY_MS = 300; // faster than this, a loading screen reads as a flash

export default function useQuakes(windowKey, simulate) {
  const [state, setState] = useState({ status: "loading", data: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt(a => a + 1), []);

  useEffect(() => {
    const ctl = new AbortController();
    const timeout = setTimeout(() => ctl.abort("timeout"), CLIENT_TIMEOUT_MS);
    const spinner = setTimeout(() => setState(s => ({ ...s, status: "loading" })), SPINNER_DELAY_MS);
    const qs = new URLSearchParams({ window: windowKey, ...(simulate && { simulate }) });

    (async () => {
      try {
        const res = await fetch(`/api/quakes?${qs}`, { signal: ctl.signal });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw Object.assign(new Error(body.message || `Server error ${res.status}`), { kind: res.status === 503 ? "source" : "server" });
        }
        setState({ status: "ready", data: await res.json(), error: null });
      } catch (err) {
        if (ctl.signal.aborted && ctl.signal.reason !== "timeout") return; // superseded by a newer request
        const kind = ctl.signal.reason === "timeout" ? "timeout" : err.kind || "network";
        setState({ status: "error", data: null, error: { kind, message: err.message } });
      } finally { clearTimeout(timeout); clearTimeout(spinner); }
    })();

    return () => { ctl.abort(); clearTimeout(timeout); clearTimeout(spinner); };
  }, [windowKey, simulate, attempt]);

  return { ...state, retry };
}
