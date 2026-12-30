// Phone and tablet version of the lists (up to 1023px): title and date, chips, field search,
// compact cards and a floating create button. ListPage (or CrmStore.jsx, for Cord Blood Leads and Enrollments) keeps
// the state and does the filtering. The mobile config of a list (`mobile` in list.jsx):
//   scopeChips: chips are My / Team / All instead of the statuses   dateInHeader: date filter next to the title, else in the filter sheet
//   noReport: no Send Report button                                  search: [field name, value(r), placeholder]
//   card(r, c): title, id, dot, tags, lines, foot, side, more, action. c.embed: the list is a tab of an account, so cards are
//   titled by the record instead of the account
import React, { useEffect, useState } from 'react';
import SendReport from './SendReport.jsx';
import { Icon, Select, FilterButton } from './ui.jsx';
import { TODAY } from '../data/bdData.js';
import { WorkspaceButton, Sheet } from '../layout/Mobile.jsx';
import { RecordLink, useSticky } from '../routing/hooks.jsx';

export const CARDS = '(max-width: 1023px)';
export function useMedia(q) {
  const [on, setOn] = useState(() => window.matchMedia(q).matches);
  useEffect(() => { const m = window.matchMedia(q), f = () => setOn(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, [q]);
  return on;
}

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dm = (days) => { const d = new Date(TODAY); d.setDate(d.getDate() + days); return String(d.getDate()).padStart(2, '0') + ' ' + MON[d.getMonth()]; };
// The dates behind a preset, for example "16 Nov - 16 Dec".
const rangeText = (r) => (r === 'all' ? 'Any time' : r === 'today' ? dm(0) : r === 'overdue' ? 'Before ' + dm(0) : r[0] === 'p' ? dm(-r.slice(1)) + ' - ' + dm(0) : dm(0) + ' - ' + dm(+r.slice(1)));

function Card({ c, ctx }) {
  return (
    <li className="mc">
      <div className="mc-h">
        <div className="mc-n">
          <RecordLink c={ctx} className="mc-t">{c.dot ? <i style={{ '--c': c.dot[1] }} role="img" aria-label={c.dot[0] + ' priority'} /> : null}<span>{c.title}</span></RecordLink>
          {c.id ? <span className="mc-id">{'#' + c.id}</span> : null}
        </div>
        <div className="mc-g">{c.tags.filter((t) => t[0]).map(([t, cls]) => <span key={t} className={`mt ${cls || 'p-inv'}`}>{t}</span>)}</div>
      </div>
      <div className="mc-b">{c.lines.filter(Boolean).map((l, i) => <p key={i}>{l}</p>)}</div>
      {c.foot || c.side || c.more || c.action ? (
        <div className="mc-f">
          {c.foot ? <span className={c.foot.red ? 'red' : ''}><Icon name={c.foot.icon || 'clock'} size={14} /><span>{c.foot.text}</span></span> : <span />}
          {c.side || null}
          {c.more ? <button type="button" className="mb alt" onClick={c.more.go}>{c.more.label}</button> : null}
          {c.action ? <button type="button" className={`mb ${c.action.red ? 'red' : ''}`} onClick={c.action.go}>{c.action.label}</button> : null}
        </div>
      ) : null}
    </li>
  );
}

// Workspace and profile buttons, above every title.
const Top = ({ profile }) => <div className="ml-w"><WorkspaceButton /><button type="button" className="ml-a" aria-label="Your profile" onClick={profile}><Icon name="user" size={20} color="#fff" /></button></div>;
// The header of pages without a list.
export function MobileHead({ title, profile }) {
  return <div className="ml-h"><Top profile={profile} /><div className="ml-r"><h1>{title}</h1></div></div>;
}

// p: everything ListPage hands over. m: the module's mobile config, see the list.jsx files. p.quick: toggles above the cards.
export default function MobileList({ p }) {
  const { cfg, m, embed, rows, ctx, profile } = p;
  const [adding, setAdding] = useState(false);
  const key = [p.scope, p.tab, p.q, p.field, p.range, JSON.stringify(p.f), JSON.stringify(p.sort), (p.quick || []).map((c) => c.on)].join('|');
  // Number of cards shown, kept while a record is open and reset when the filters change.
  const [shown, setShown] = useSticky(embed ? '' : cfg.title + cfg.dateLabel + '#cards', { key, n: 10 }), n = shown.key === key ? shown.n : 10, setN = (x) => setShown({ key, n: x });
  const chips = m.scopeChips ? p.scopes.map(([k, l]) => ({ k, l, on: p.scope === k, go: () => p.setScope(k) })) : cfg.statusKey ? ['All'].concat(cfg.tabs).map((t) => ({ k: t, l: t, on: p.tab === t, go: () => p.setTab(t) })) : [];
  const date = <Select className="ml-d" value={p.range} text={rangeText(p.range)} onChange={(e) => p.setRange(e.target.value)}>{p.ranges.map((o) => <option key={o[0]} value={o[0]}>{o[1]}</option>)}</Select>;
  const noun = m.noun || cfg.noun, fields = m.search, cur = fields && fields[p.field];
  const inSheet = !m.dateInHeader || embed;
  const extra = (!m.scopeChips && !cfg.noScopes && !embed && p.scope !== 'all' ? 1 : 0) + (inSheet && p.range !== 'all' ? 1 : 0);
  const seg = (label, el) => <div className="fp-f" key={label}><span className="fp-l">{label}</span>{el}</div>;
  const sheet = (
    <>
      {m.scopeChips || cfg.noScopes || embed ? null : seg('Show', <div className="seg">{p.scopes.map(([k, l]) => <button key={k} type="button" className={p.scope === k ? 'on' : ''} aria-pressed={p.scope === k} onClick={() => p.setScope(k)}>{l.split(' ')[0]}</button>)}</div>)}
      {inSheet ? seg(cfg.dateLabel, <Select className="in" value={p.range} onChange={(e) => p.setRange(e.target.value)}>{p.ranges.map((o) => <option key={o[0]} value={o[0]}>{o[1]}</option>)}</Select>) : null}
      {seg('Sort by', (
        <Select className="in" value={p.sort ? p.sort.key + ':' + p.sort.dir : ''} onChange={(e) => { const [k, dir] = e.target.value.split(':'); p.setSort({ key: k, dir: +dir }); }}>
          <option value="">{'Newest first'}</option>
          {p.sorts.map((c) => [[-1, ' ↓'], [1, ' ↑']].map(([dir, mark]) => <option key={c.sort + dir} value={c.sort + ':' + dir}>{c.label + mark}</option>))}
        </Select>
      ))}
    </>
  );
  const search = (
    <div className="ml-s">
      {fields ? <Select className="ml-f" value={cur[0]} onChange={(e) => p.setField(fields.findIndex((x) => x[0] === e.target.value))}>{fields.map((x) => <option key={x[0]}>{x[0]}</option>)}</Select> : null}
      <input type="search" aria-label={cur ? 'Search by ' + cur[0] : cfg.search} placeholder={cur ? cur[2] || 'Search by ' + cur[0].toLowerCase() : cfg.search} value={p.q} onChange={(e) => p.setQ(e.target.value)} />
      <Icon name="search" size={20} color="#6B7280" />
    </div>
  );

  return (
    <div className={`ml ${embed ? 'emb' : ''}`}>
      {embed ? null : (
        <div className="ml-h">
          <Top profile={profile} />
          <div className="ml-r">
            <h1>{cfg.title}</h1>
            {m.dateInHeader ? <div className="ml-dw"><Icon name="calendar" size={18} color="#1AB4D8" />{date}</div> : null}
          </div>
          {chips.length ? <div className={`ml-c ${m.scopeChips ? 'fit' : ''}`} role="group" aria-label="Views">{chips.map((c) => <button key={c.k} type="button" className={c.on ? 'on' : ''} aria-pressed={c.on} onClick={c.go}>{c.l}</button>)}</div> : null}
          {search}
        </div>
      )}
      <div className="ml-p">
        {embed ? search : null}
        {p.quick && p.quick.length ? <div className="ml-q" role="group" aria-label="Needs attention">{p.quick.map((c) => <button key={c.label} type="button" className={`chip ${c.on ? 'on' : ''}`} aria-pressed={c.on} onClick={c.go}><Icon name={c.icon} size={14} />{c.label}<span className="n">{c.count}</span></button>)}</div> : null}
        <div className="ml-b">
          <span role="status">{rows.length + ' ' + (rows.length === 1 ? noun.replace(/ies$/, 'y').replace(/s$/, '') : noun)}</span>
          {p.anyFilter || extra ? <button type="button" className="lk2" onClick={p.clearAll}>{'Clear'}</button> : null}
          <FilterButton icon head={sheet} extra={extra} fields={p.fields} applied={p.f} onApply={p.setF} />
          {embed || m.noReport ? null : <SendReport className="ml-x" report={p.report} toast={p.toast} />}
        </div>
        {rows.length ? <ul className="ml-l">{rows.slice(0, n).map((r) => <Card key={r.id} c={m.card(r, Object.assign(ctx(r), { embed }))} ctx={ctx(r)} />)}</ul> : (
          <div className="empty"><span style={{ fontSize: '15px', fontWeight: 600 }}>{'No records found'}</span><span style={{ color: '#4B5563' }}>{'Try adjusting your filters or search.'}</span><button type="button" className="btn2" style={{ marginTop: '8px' }} onClick={p.clearAll}>{'Clear filters'}</button></div>
        )}
        {rows.length > n ? <button type="button" className="ml-m" onClick={() => setN(n + 10)}>{'Show more'}<span>{(rows.length - n) + ' left'}</span></button> : null}
      </div>
      {adding ? <Sheet title="Create new" items={p.createItems} onClose={() => setAdding(false)} /> : null}
      {embed || !(cfg.create || p.createItems) ? null : <button type="button" className="fab" aria-label={cfg.create || 'Create new'} onClick={p.createItems ? () => setAdding(true) : p.create}><Icon name="plus" size={28} width={2.2} /></button>}
    </div>
  );
}
