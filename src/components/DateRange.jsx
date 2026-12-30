// Date-range dropdown of a list. dir: 'past' or 'future' presets, see data/ranges.js.
import React, { useState } from 'react';
import { Icon, useDismiss } from './ui.jsx';
import { RANGES } from '../data/ranges.js';

export default function DateRange({ label, dir, value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, setOpen);
  const opts = RANGES[dir], cur = opts.find((o) => o[0] === value);
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" className={`tb ${value !== 'all' ? 'on' : ''}`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="calendar" size={14} />
        {value === 'all' ? label : label + ': ' + cur[1]}
      </button>
      {open ? (
        <ul role="listbox" className="menu" style={{ right: 'auto', minWidth: '180px' }}>
          {opts.map((o) => (
            <li key={o[0]} role="option" aria-selected={o[0] === value} className={`mi ${o[0] === value ? 'on' : ''}`} onMouseDown={(e) => { e.preventDefault(); onChange(o[0]); setOpen(false); }}>
              <span style={{ flex: 1 }}>{o[1]}</span>
              {o[0] === value ? <Icon name="check" size={14} /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
