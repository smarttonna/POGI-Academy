import { useState } from 'react';
import type { Exhibit } from '../types';

interface Props {
  exhibit: Exhibit;
}

export function ExhibitPanel({ exhibit }: Props) {
  const [active, setActive] = useState(0);
  const tab = exhibit.tabs[active] ?? exhibit.tabs[0];
  if (!tab) return null;

  return (
    <aside className="exhibit-panel" aria-label="Client medical record">
      <div className="exhibit-header">
        <span className="exhibit-badge">Client Chart</span>
        <div className="exhibit-tabs" role="tablist" aria-label="Medical record sections">
          {exhibit.tabs.map((t, idx) => (
            <button
              key={t.title}
              type="button"
              role="tab"
              aria-selected={idx === active}
              className={`exhibit-tab ${idx === active ? 'active' : ''}`}
              onClick={() => setActive(idx)}
            >
              {t.title}
            </button>
          ))}
        </div>
      </div>

      <div className="exhibit-body" role="tabpanel">
        {tab.kind === 'notes' ? (
          <div className="notes-list">
            {tab.entries.map((entry, idx) => (
              <div key={idx} className="note-entry">
                {entry.time && <span className="note-time">{entry.time}</span>}
                <p>{entry.text}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="table-scroll">
            <table className="clinical-table">
              <caption className="visually-hidden">{tab.title}</caption>
              <thead>
                <tr>
                  {tab.columns.map((col) => (
                    <th key={col} scope="col">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tab.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) =>
                      cIdx === 0 ? (
                        <th key={cIdx} scope="row">
                          {cell}
                        </th>
                      ) : (
                        <td key={cIdx}>{cell}</td>
                      )
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </aside>
  );
}
