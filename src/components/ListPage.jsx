// The list page every module uses, driven by a config (the list.jsx file of the module).
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCrm } from '../store/context.js';
import { useCloseTo, useSticky } from '../routing/hooks.jsx';
import { Select, FilterButton, Icon, Pager } from './ui.jsx';
import DateRange from './DateRange.jsx';
import SendReport from './SendReport.jsx';
import MobileList, { CARDS, useMedia } from './MobileList.jsx';
import { RANGES, inRange } from '../data/ranges.js';
import { ME, TEAM } from '../data/bdData.js';

function paginate(rows, page, size, set) {
  const total = rows.length, pages = Math.max(1, Math.ceil(total / size)), p = Math.min(Math.max(1, page), pages), nums = [];
  for (let i = 1; i <= pages; i++) { if (i === 1 || i === pages || Math.abs(i - p) <= 1) nums.push(i); else if (nums[nums.length - 1] !== '…') nums.push('…'); }
  return { rows: rows.slice((p - 1) * size, p * size), pager: { total, page: p, pages, size, from: total ? (p - 1) * size + 1 : 0, to: Math.min(p * size, total), nums, go: (n) => set({ page: n, size }), setSize: (n) => set({ page: 1, size: n }) } };
}
const uniqOf = (rows, k) => Array.from(new Set([].concat(...rows.map((r) => r[k])).filter(Boolean))).sort();

// path: the list's URL. The create form opens at path + '/new', and search, filters and page are remembered under it.
// action: replaces the standard create button. A config without `create` has no button. createItems: choices of the + button.
// embed: only the toolbar and table, for a tab of a details page. from: page that Back returns to from a record opened here.
// cfg.to(row): URL of the row's page. cfg.mobile: cards for phones and tablets; without it, table rows become cards by CSS.
export default function ListPage({ cfg, path, actions, action, embed, from, createItems }) {
  const { notify: toast, openProf: profile } = useCrm(), navigate = useNavigate(), { pathname } = useLocation();
  const small = useMedia(CARDS), m = small ? cfg.mobile : null, key = (name) => (path ? path + '#' + name : ''); // key to remember a setting under
  const [field, setField] = useSticky(key('field'), 0); // which field the mobile search looks in
  const [scope, setScope0] = useSticky(key('scope'), 'all');
  const [tab, setTab0] = useSticky(key('tab'), 'All');
  const [q, setQ0] = useSticky(key('q'), '');
  const [qid, setQid0] = useSticky(key('qid'), '');
  const [range, setRange0] = useSticky(key('range'), 'all');
  const [f, setF0] = useSticky(key('f'), {});
  const [sort, setSort] = useSticky(key('sort'), cfg.sort);
  const [pg, setPg] = useSticky(key('pg'), { page: 1, size: 10 });
  const [chip, setChip0] = useSticky(key('chip'), {});
  const form = !!path && pathname === path + '/new', openForm = () => navigate(path + '/new', { state: { modal: true } }), closeForm = useCloseTo(path);
  const data = cfg.data;
  const first = (set) => (v) => { set(v); setPg((p) => ({ page: 1, size: p.size })); };
  const [setScope, setTab, setQ, setQid, setRange, setF, setChip] = [setScope0, setTab0, setQ0, setQid0, setRange0, setF0, setChip0].map(first);

  const passF = (r) => Object.keys(f).every((k) => { const v = f[k] || []; if (!v.length) return true; const x = r[k]; return Array.isArray(x) ? x.some((y) => v.includes(y)) : v.includes(x); });
  const found = data.filter((r) => (!q || (m && m.search ? String(m.search[field][1](r) || '') : r.id + ' ' + cfg.searchOf(r)).toLowerCase().includes(q.trim().toLowerCase()))
    && (!qid || r.id.toLowerCase().includes(qid.trim().toLowerCase().replace('#', '')))
    && passF(r)), base = found.filter((r) => inRange(r[cfg.dateKey], range));
  const chips = cfg.chips || [];
  const passC = (r) => chips.every(([l, , fn]) => !chip[l] || fn(r));
  const inScope = (s) => (r) => s === 'all' || (s === 'my' ? r.assignee === ME : TEAM.includes(r.assignee));
  const scopedAll = base.filter(inScope(scope));
  const scoped = scopedAll.filter(passC);
  const tabs = cfg.statusKey ? ['All'].concat(cfg.tabs).map((t) => ({ t, n: t === 'All' ? scoped.length : scoped.filter((r) => r[cfg.statusKey] === t).length })) : null;
  let rows = scoped.filter((r) => !cfg.statusKey || tab === 'All' || r[cfg.statusKey] === tab);
  if (sort) rows = rows.slice().sort((a, b) => { const x = a[sort.key], y = b[sort.key]; if (x == null || x === '') return 1; if (y == null || y === '') return -1; return (x > y ? 1 : x < y ? -1 : 0) * sort.dir; });
  const report = { noun: cfg.noun, dateOf: (r) => r[cfg.dateKey], label: cfg.dateLabel, dir: cfg.dateDir, range, rows: found.filter(inScope(scope)).filter((r) => passC(r) && (!cfg.statusKey || tab === 'All' || r[cfg.statusKey] === tab)) };
  const sorts = cfg.cols.filter((c) => c.sort); // cards have no headings to click, so small screens get a Sort menu
  const { rows: pageRows, pager } = paginate(rows, pg.page, pg.size, setPg);
  const fields = cfg.filters.map(([key, label]) => ({ key, label, options: uniqOf(data, key) }));
  const anyFilter = q || qid || range !== 'all' || Object.keys(f).some((k) => (f[k] || []).length) || Object.keys(chip).some((k) => chip[k]);
  const clear = () => { setQ0(''); setQid0(''); setRange0('all'); setF0({}); setChip0({}); setPg((p) => ({ page: 1, size: p.size })); };
  const ctx = (r) => ({ ...actions, toast, to: cfg.to ? cfg.to(r) : null, state: from ? { from } : undefined,
    open: () => (cfg.to ? navigate(cfg.to(r), { state: from ? { from } : undefined }) : toast((r.name || (r.leadId ? r.type : r.leadName) || r.account) + ': detail page is next in the design queue')) });
  const onSort = (k) => setSort(sort && sort.key === k ? { key: k, dir: -sort.dir } : { key: k, dir: -1 });
  const onCreate = (t) => {
    const msg = cfg.save ? cfg.save(t) : t; // forms that save their own record pass the message
    closeForm(); clear(); setTab0('All'); setScope0('all'); setSort(null); // newest first: save() puts the row at the top
    toast(msg);
  };
  const scopes = [['my', 'My ' + cfg.noun], ['team', 'Team ' + cfg.noun], ['all', 'All ' + cfg.noun]];

  const createForm = form && cfg.CreateForm ? <cfg.CreateForm me={ME} onClose={closeForm} onCreate={onCreate} /> : null;
  if (m) {
    const p = { cfg, m, embed, rows, ctx, profile, scopes, scope, setScope, tab, setTab, q, setQ, field, setField: (i) => { setField(i); setQ(''); }, range, setRange, ranges: RANGES[cfg.dateDir], f, setF, fields, sort, setSort, sorts,
      anyFilter, clearAll: () => { clear(); setTab0('All'); setScope0('all'); setSort(cfg.sort); }, report, toast, create: openForm, createItems,
      quick: chips.map(([l, icon, fn]) => ({ label: l, icon, on: !!chip[l], count: scopedAll.filter((r) => (tab === 'All' || r[cfg.statusKey] === tab) && chips.every(([l2, , f2]) => l2 === l || !chip[l2] || f2(r))).filter(fn).length, go: () => setChip(Object.assign({}, chip, { [l]: !chip[l] })) })) };
    return <><MobileList p={p} />{createForm}</>;
  }

  return (
    <>
      {embed ? null : (
      <div className="ph-bar" style={tabs ? null : { paddingBottom: '14px' }}>
        <div className="ph-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <h1 className="h1">{cfg.title}</h1>
            {cfg.noScopes || cfg.scopeSelect ? null : (
              <div className="seg" role="tablist" aria-label="Ownership">
                {scopes.map(([k, l]) => (
                  <button key={k} role="tab" aria-selected={scope === k} className={scope === k ? 'on' : ''} onClick={() => setScope(k)}>
                    {l}<span>{base.filter(inScope(k)).length}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {cfg.scopeSelect ? (
              <div className="sw" style={{ width: '170px' }}>
                <Select className="in" style={{ height: '34px', paddingRight: '32px' }} value={scope} onChange={(e) => setScope(e.target.value)}>
                  {scopes.map(([k, l]) => <option key={k} value={k}>{l + ' (' + base.filter(inScope(k)).length + ')'}</option>)}
                </Select>
                <span className="cv" style={{ top: '10px' }}><Icon name="down" size={14} color="#6B7280" /></span>
              </div>
            ) : null}
            {action || !cfg.create ? action : <button className="btn" onClick={openForm}><Icon name="plus" size={14} width={2.4} />{cfg.create}</button>}
          </div>
        </div>
        {chips.length ? (
          <div className="att">
            <span className="lab">{'Needs attention'}</span>
            {chips.map(([l, icon, fn]) => (
              <button key={l} className={`chip ${chip[l] ? 'on' : ''}`} aria-pressed={!!chip[l]} onClick={() => setChip(Object.assign({}, chip, { [l]: !chip[l] }))}>
                <Icon name={icon} size={14} />{l}<span className="n">{scopedAll.filter((r) => (tab === 'All' || r[cfg.statusKey] === tab) && chips.every(([l2, , f2]) => l2 === l || !chip[l2] || f2(r))).filter(fn).length}</span>
              </button>
            ))}
          </div>
        ) : null}
        {tabs ? (
          <div role="tablist" aria-label={cfg.title + ' status'} className="tabs">
            {tabs.map(({ t, n }) => (
              <button key={t} role="tab" className={`tab ${tab === t ? 'on' : ''}`} aria-selected={tab === t} onClick={() => setTab(t)}>
                {t}<span className="n">{n}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>
      )}
      {createForm}
      <div className="pg" style={embed ? { padding: '16px 20px 20px' } : null}>
        <div className="tbar">
          <label className="srch">
            <Icon name="search" size={16} color="#6B7280" />
            <input type="search" aria-label={cfg.search} placeholder={cfg.search} value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          {cfg.idPh && !embed ? (
          <label className="srch sm">
            <input type="search" aria-label={cfg.idPh} placeholder={cfg.idPh} value={qid} onChange={(e) => setQid(e.target.value)} />
          </label>
          ) : null}
          <DateRange label={cfg.dateLabel} dir={cfg.dateDir} value={range} onChange={setRange} />
          <FilterButton fields={fields} applied={f} onApply={setF} />
          {embed ? null : <SendReport className="tb" report={report} toast={toast} />}
          {anyFilter ? <button className="lk2" onClick={clear}>{'Clear all'}</button> : null}
          {sorts.length ? (
            <div className="m-only m-sort">
              <Select className="tb" value={sort ? sort.key + ':' + sort.dir : ''} onChange={(e) => { const [key, dir] = e.target.value.split(':'); setSort({ key, dir: +dir }); }}>
                <option value="">{'Sort by'}</option>
                {sorts.map((c) => [[-1, ' ↓'], [1, ' ↑']].map(([dir, mark]) => <option key={c.sort + dir} value={c.sort + ':' + dir}>{c.label + mark}</option>))}
              </Select>
            </div>
          ) : null}
          <Pager pager={pager} />
        </div>
        <div className="tw">
          <table className={`t sk bd ${cfg.narrow ? 'nar' : ''}`}>
            <thead>
              <tr>
                {cfg.cols.map((c, i) => (
                  <th key={i} scope="col" className={c.sticky === 'r' ? 'stk-r' : ''} aria-sort={c.sort && sort && sort.key === c.sort ? (sort.dir > 0 ? 'ascending' : 'descending') : undefined}>
                    {c.sort ? (
                      <button className="thb" onClick={() => onSort(c.sort)}>
                        {c.label}
                        <Icon name={sort && sort.key === c.sort ? (sort.dir > 0 ? 'sortUp' : 'sortDown') : 'sort'} size={12} color={sort && sort.key === c.sort ? '#0E7490' : '#9CA3AF'} />
                      </button>
                    ) : c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr key={r.id}>
                  {cfg.cols.map((c, i) => <td key={i} className={c.sticky === 'r' ? 'stk-r' : ''}>{c.cell(r, ctx(r))}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 ? (
            <div className="empty">
              <span style={{ fontSize: '15px', fontWeight: 600, color: '#111827' }}>{'No records found'}</span>
              <span style={{ fontSize: '13px', color: '#4B5563' }}>{'Try adjusting your filters or search criteria.'}</span>
              <button className="btn2" style={{ marginTop: '8px' }} onClick={() => { clear(); setTab0('All'); setScope0('all'); }}>{'Clear filters'}</button>
            </div>
          ) : null}
        </div>
        <div className="m-only"><Pager pager={pager} toTop /></div>
      </div>
    </>
  );
}
