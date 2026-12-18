import { useEffect } from "react";
import { formatLapTime } from "../../domain/laps.js";
import "./insights.css";

// Qualifying head-to-head across a season for drivers A and B: a page tab. The scan starts when the tab opens,
// is cached per pair, and is cancelled when the tab closes.
export default function SeasonPanel({ year, drivers, season }) {
  const [a, b] = drivers;
  const { rows, progress, incomplete, load, cancel } = season;

  useEffect(() => {
    load();
    return cancel;
  }, [load, cancel]);

  const wins = rows ? [rows.filter((row) => row.d < 0).length, rows.filter((row) => row.d > 0).length] : [0, 0];
  const scale = rows?.length ? Math.max(...rows.map((row) => Math.abs(row.d)), 0.05) : 1;

  return (
    <section className="season" aria-labelledby="season-title">
      <div className="season__head">
        <h2 id="season-title" className="season__title">
          Κατατακτήριες {year}
        </h2>
        <p className="season__lede">
          {a.label} – {b.label} · καλύτερος γύρος κάθε Γκραν Πρι
        </p>
      </div>
      {progress && (
        <div className="season__progress" role="status">
          <span className="spinner" aria-hidden="true" />
          <span>
            {progress.total
              ? `Έλεγχος ${progress.current.replace("Grand Prix", "GP")} · ${progress.checked + 1} από ${progress.total}`
              : "Φόρτωση ημερολογίου…"}
          </span>
        </div>
      )}
      {incomplete && (
        <p className="empty-note" role="alert">
          Το OpenF1 δεν απάντησε για όλα τα Γκραν Πρι. Δοκίμασε ξανά σε λίγο.
        </p>
      )}
      {rows && rows.length > 0 && (
        <>
          <div className="season__score">
            <span style={{ "--c": a.color }}>
              <span className="swatch" aria-hidden="true" />
              {a.label} <b className="num">{wins[0]}</b>
            </span>
            <span className="season__score-label">ταχύτερος στις κατατακτήριες</span>
            <span style={{ "--c": b.color }}>
              <b className="num">{wins[1]}</b> {b.label}
              <span className="swatch" aria-hidden="true" />
            </span>
          </div>
          <table className="data-table season__table">
            <caption className="visually-hidden">Διαφορά καλύτερου γύρου ανά Γκραν Πρι</caption>
            <thead>
              <tr>
                <th scope="col">Γκραν Πρι</th>
                <th scope="col" style={{ "--c": a.color }}>
                  {a.label}
                </th>
                <th scope="col" style={{ "--c": b.color }}>
                  {b.label}
                </th>
                <th scope="col" className="season__bar-head">
                  Διαφορά
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const winner = row.d < 0 ? a : row.d > 0 ? b : null;
                return (
                  <tr key={row.gp}>
                    <th scope="row">{row.gp}</th>
                    <td className={row.d < 0 ? "is-best" : undefined}>
                      <span className="num">{formatLapTime(row.t1)}</span>
                    </td>
                    <td className={row.d > 0 ? "is-best" : undefined}>
                      <span className="num">{formatLapTime(row.t2)}</span>
                    </td>
                    <td className="season__bar-cell">
                      <div className="season__bar">
                        <span className="diverging" style={winner ? { "--c": winner.color } : undefined}>
                          <span
                            className={`diverging__bar ${row.d < 0 ? "diverging__bar--left" : ""}`}
                            style={{ width: `${(Math.abs(row.d) / scale) * 50}%` }}
                          />
                        </span>
                        <span className="num season__delta">
                          {winner ? `${winner.label} ${Math.abs(row.d).toFixed(3)}` : "ίσοι"}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}
      {rows && rows.length === 0 && !progress && !incomplete && (
        <p className="empty-note">Δεν βρέθηκαν κατατακτήριες με γύρους και για τους δύο οδηγούς στο {year}.</p>
      )}
    </section>
  );
}
