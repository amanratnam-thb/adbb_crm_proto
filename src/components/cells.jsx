// Small pieces shared by the lists: table cells, and the parts of the cards on phones and tablets.
import React from 'react';
import { RecordLink } from '../routing/hooks.jsx';
import { TODAY, contacts, fmtDT } from '../data/bdData.js';

// ---------- table cells ----------
export const ini = (n) => n.replace(/^Dr\.? /, '').split(' ').map((p) => p[0]).filter((c, i, a) => i === 0 || i === a.length - 1).join('');
export const Person = ({ name }) => (name
  ? <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span className="av">{ini(name)}</span>{name}</div>
  : <span className="mut">{'Unassigned'}</span>);
export const Pill = ({ v, map }) => (v ? <span className={`pill ${map[v] || 'p-inv'}`}>{v}</span> : <span className="mut">{'—'}</span>);
// Record ID and name in the first column. c: the row's ctx from ListPage.
export const Head = ({ id, name, meta, c }) => (
  <>
    <RecordLink c={c} className="lid">{'#' + id}</RecordLink>
    <RecordLink c={c} className="lnk">{name}</RecordLink>
    {meta ? <span className="meta">{meta}</span> : null}
  </>
);
export const Tags = ({ items }) => (items.length
  ? <span className="tags" style={{ marginTop: 0 }}>{items.map((t) => <span key={t} className="tag tg-ln">{t}</span>)}</span>
  : <span className="mut">{'—'}</span>);
export const PRIO = { Mandatory: '#164E63', High: '#0E7490', Medium: '#7CC9DC', Low: '#D1D5DB', Normal: '#D1D5DB' };
export const Prio = ({ v }) => !v ? '—' : <span className="pd" style={{ '--c': PRIO[v] }}>{v}</span>;
export const km = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' km';
export const or = (v) => v || '—';
export const fmtDob = (iso) => (iso ? new Date(iso + 'T00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');

// ---------- cards ----------
export const DOT = { High: '#E5484D', Medium: '#1AB4D8', Low: '#B0B5BD' };
export const dot = (v) => (DOT[v] ? [v, DOT[v]] : null);
export const join = (...xs) => { const a = xs.filter(Boolean); return a.length ? a.map((x, i) => <React.Fragment key={i}>{i ? <s>{'|'}</s> : null}{x}</React.Fragment>) : null; };
export const call = (n, c) => <button type="button" className="mc-p" onClick={() => c.toast('Calling ' + n + ' is simulated in the prototype')}>{n}</button>;
export const due = (d, open) => ({ text: d ? 'Due on: ' + fmtDT(d) : 'No due date', red: !!d && open && d < TODAY });
export const person = (r) => contacts.find((x) => (r.contactId ? x.id === r.contactId : x.name === r.contact && x.accounts.includes(r.account))) || {};
