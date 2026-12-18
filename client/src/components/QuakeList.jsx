import { useState } from "react";
import { magClass, magLabel, fmtTime } from "../lib.js";

const PAGE = 20;

export default function QuakeList({ quakes, onOpen }) {
  const [shown, setShown] = useState(PAGE);
  return (
    <>
      <ul className="quakes">
        {quakes.slice(0, shown).map(q => (
          <li key={q.id}>
            <button type="button" aria-haspopup="dialog" onClick={() => onOpen(q)}>
              <span className={`mag ${magClass(q.mag)}`}>
                <strong>{q.mag.toFixed(1)}</strong><small>{magLabel(q.mag)}</small>
              </span>
              <span className="what">
                <span className="place">{q.place}</span>
                <span className="when">{fmtTime(q.time)}, depth {Math.round(q.depth)} km</span>
              </span>
              <span className="row-action" aria-hidden="true">Details <span>↗</span></span>
            </button>
          </li>
        ))}
      </ul>
      {shown < quakes.length && (
        <button type="button" className="more" onClick={() => setShown(s => s + PAGE)}>
          Show 20 more ({quakes.length - shown} remaining)
        </button>
      )}
    </>
  );
}
