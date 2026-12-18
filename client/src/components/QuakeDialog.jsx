import { useEffect, useRef } from "react";
import { fmtTime, magLabel } from "../lib.js";

export default function QuakeDialog({ quake, onClose }) {
  const ref = useRef(null);
  useEffect(() => { if (quake && !ref.current.open) ref.current.showModal(); }, [quake]);
  return (
    <dialog ref={ref} aria-labelledby="dlg-title" onClose={onClose}
      onClick={e => e.target === ref.current && ref.current.close()}>
      {quake && (
        <>
          <div className="dlg-head">
            <p className="kicker">Magnitude {quake.mag.toFixed(1)}, {magLabel(quake.mag).toLowerCase()}</p>
            <button type="button" onClick={() => ref.current.close()}>Close</button>
          </div>
          <h2 id="dlg-title">{quake.place}</h2>
          <dl>
            <dt>Time</dt><dd>{fmtTime(quake.time)} (your time zone)</dd>
            <dt>Depth</dt><dd>{quake.depth.toFixed(1)} km</dd>
            <dt>Location</dt><dd>{quake.lat.toFixed(2)}, {quake.lon.toFixed(2)}</dd>
            <dt>Felt reports</dt><dd>{quake.felt ?? "None submitted"}</dd>
          </dl>
          <p className="note">Magnitude and location are preliminary and may be revised by USGS.</p>
          <a href={quake.url} target="_blank" rel="noreferrer">Open the USGS event page (new tab)</a>
        </>
      )}
    </dialog>
  );
}
