// Account details (Business Development): summary card, details with history and the Update Account panel, one tab per
// kind of linked record, Engagement History and Trace. The record tabs reuse the module lists from bd.jsx.
import React, { useRef, useState } from 'react';
import { Icon } from './ui.jsx';
import { Pick } from './form.jsx';
import { InfoCard, SideCard, AuditTrail, Tabs, EmptyTab } from './parts.jsx';
import LocationPicker from './LocationPicker.jsx';
import { useForm, accountRules, ACC_TYPES, CATEGORIES, ACC_STATUS, DATA_QUALITY, GEO, UAE } from './bdForms.jsx';
import { MODULES, ACC_ST, ListPage, DateRange, inRange } from './bd.jsx';
import { ME, TODAY, ASSIGNEES, REGIONS, contacts, deals, visits, b2bLeads, tasks, contactsOf, renameAccount, fmtD, fmtDT } from './bdData.js';

const TABS = [['details', 'Details'], ['contacts', 'Contacts'], ['deals', 'Deals'], ['visits', 'Activity'], ['leads', 'Leads'], ['tasks', 'Tasks'], ['eng', 'Engagement History'], ['trace', 'Trace']];
// icon, tint and tab of each kind of record in the histories
const KIND = {
  Account: { icon: 'building', bg: '#EAF8FC', fg: '#0E7490', tab: 'details' }, Contact: { icon: 'contact', bg: '#F3F4F6', fg: '#374151', tab: 'contacts' }, Deal: { icon: 'deal', bg: '#DBEAFE', fg: '#1D4ED8', tab: 'deals' },
  Activity: { icon: 'pin', bg: '#FEE2E2', fg: '#B91C1C', tab: 'visits' }, Lead: { icon: 'users', bg: '#D1FAE5', fg: '#047857', tab: 'leads' }, Task: { icon: 'task', bg: '#FFEDD5', fg: '#C2410C', tab: 'tasks' }
};
const or = (v) => v || '—';
const bare = (n) => (n || '').replace(/^(Dr|Mr|Ms|Mrs) /, '');
const own = (list, a) => list.filter((r) => r.account === a.name);
const addressOf = (a) => [a.addr1, a.addr2, a.area, a.city !== a.area ? a.city : '', a.state !== a.city ? a.state : '', a.country, a.pobox ? 'P.O. Box ' + a.pobox : ''].filter(Boolean).join(', ');

// Everything that happened on the account and its linked records, newest first.
function eventsOf(a) {
  const out = [], add = (kind, r, at, by, ti, o) => out.push(Object.assign({ kind, id: r.id, at, by: by || 'System', ti, lines: [], rm: '', person: '' }, o));
  const created = (kind, r, person, lines, rm) => add(kind, r, r.created, r.createdBy || r.assignee, kind + ' Created', { person: bare(person), lines, rm });
  const updates = (kind, r, person) => (r.history || []).forEach((h) => add(kind, r, h.at, h.by, h.ti || kind + ' Updated', { lines: h.lines || [[h.fl, h.fv]], rm: h.rm, person: bare(person) }));
  created('Account', a, '', []); updates('Account', a);
  contactsOf(a).forEach((c) => { created('Contact', c, c.name, [['Contact', c.name], ['Role', c.role]]); updates('Contact', c, c.name); });
  own(deals, a).forEach((r) => { created('Deal', r, r.contact, [['Deal name', r.name], ['Deal type', r.type], ['Deal value', r.value == null ? '' : r.currency + ' ' + r.value.toLocaleString('en-US')]], r.remarks); updates('Deal', r, r.contact); });
  own(b2bLeads, a).forEach((r) => created('Lead', r, r.contact, [['Lead name', r.leadName], ['Source', r.source]], r.remarks));
  own(tasks, a).forEach((r) => created('Task', r, r.contact, [['Task name', r.name], ['Task type', r.type]], r.desc));
  own(visits, a).forEach((r) => {
    add('Activity', r, r.checkIn, r.assignee, 'Activity Checked In', { lines: [['Activity type', r.type], ['Contact met', r.contact]], person: bare(r.contact) });
    if (r.checkOut) add('Activity', r, r.checkOut, r.assignee, 'Activity Checked Out', { lines: [['Outcome', r.outcome], ['Probability of conversion', r.conversion + '%'], ['Next action', r.nextAction]], rm: r.remarks, person: bare(r.contact) });
  });
  return out.sort((x, y) => y.at - x.at);
}
const time = (d) => fmtDT(d).slice(fmtD(d).length + 1);

function Engagement({ events, open }) {
  const [kind, setKind] = useState(''), [person, setPerson] = useState(''), [range, setRange] = useState('all');
  const people = Array.from(new Set(events.map((e) => e.person).filter((p) => p && p !== '—'))).sort();
  const rows = events.filter((e) => (!kind || e.kind === kind) && (!person || e.person === person) && inRange(e.at, range));
  const month = (d) => d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  return (
    <div style={{ padding: '16px 20px 20px' }}>
      <div className="en-b">
        <b>{'All history associated with'}</b>
        <div style={{ width: '170px' }}><Pick value={kind} onChange={setKind} ph="Select type" opts={Object.keys(KIND)} clear /></div>
        <div style={{ width: '210px' }}><Pick value={person} onChange={setPerson} ph="Select contact" opts={people} clear /></div>
        <DateRange label="Date range" dir="past" value={range} onChange={setRange} />
      </div>
      {rows.length ? (
        <ol className="en">
          {rows.map((e, i) => (
            <React.Fragment key={i}>
              {i === 0 || month(rows[i - 1].at) !== month(e.at) ? <li className="en-m">{month(e.at)}</li> : null}
              <li className="en-r">
                <span className="en-i" style={{ background: KIND[e.kind].bg, color: KIND[e.kind].fg }}><Icon name={KIND[e.kind].icon} size={16} /></span>
                <span className="en-t">{fmtD(e.at)}<br />{time(e.at)}</span>
                <div className="en-c">
                  <div><button type="button" className="lk2 num" style={{ padding: 0 }} onClick={() => open(e)}>{'#' + e.id}</button><b>{e.ti}</b><span>{'by ' + e.by}</span></div>
                  {e.lines.map(([k, v]) => <p key={k}>{k + ': '}<b>{or(v)}</b></p>)}
                  <i>{'Remarks: ' + (e.rm || 'No remarks')}</i>
                </div>
              </li>
            </React.Fragment>
          ))}
        </ol>
      ) : <EmptyTab title="No history found" text="Try a different type, contact or date range." />}
    </div>
  );
}

// Field-level log. Assumed content: the reference design did not show this tab.
function Trace({ events, open }) {
  const rows = [].concat(...events.map((e) => {
    if (/ Created$/i.test(e.ti)) return [{ e, k: 'Record created', a: '', b: '' }];
    return e.lines.filter(([, v]) => String(v).includes(' → ')).map(([k, v]) => { const [a, b] = v.split(' → '); return { e, k, a, b }; });
  }));
  return (
    <div style={{ padding: '20px' }}>
      <div className="tw"><table className="t" style={{ minWidth: '760px' }}>
        <thead><tr>{['Time', 'Record', 'Field', 'Old value', 'New value', 'User'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map(({ e, k, a, b }, i) => <tr key={i}><td className="num">{fmtDT(e.at)}</td><td><button type="button" className="lk2 num" style={{ padding: 0 }} onClick={() => open(e)}>{'#' + e.id}</button><span className="meta">{e.kind}</span></td><td>{k}</td><td>{or(a)}</td><td>{or(b)}</td><td>{e.by}</td></tr>)}</tbody>
      </table></div>
    </div>
  );
}

// tab: the tab to start on, used when coming back from a linked record. openRec(id, module, fromTab) opens one.
export default function AccountDetail({ account: a, back, toast, actions, openRec, startTab }) {
  const [tab, setTab] = useState(startTab || 'details');
  const [savedD, setSavedD] = useState(null);
  const panel = useRef(null), rules = accountRules(a);
  const f = useForm('au', {
    name: a.name, legacy: a.legacy || '', type: a.type, category: a.category || '', status: a.status, salesList: !!a.salesList, quality: a.quality || '', assignee: a.assignee, second: a.second || [], region: a.region,
    addr1: a.addr1 || '', addr2: a.addr2 || '', area: a.area, country: a.country || UAE, state: a.state || '', city: a.city || '', pobox: a.pobox || '', website: a.website || '', remarks: a.remarks || '', geo: a.geo || null
  }, rules.check, rules.onSet);
  const { d } = f, events = eventsOf(a), states = GEO[d.country] || {}, cities = states[d.state] || [], uae = d.country === UAE;
  const openEvent = (e) => { if (e.kind === 'Deal' || e.kind === 'Contact') openRec(e.id, KIND[e.kind].tab, tab); else setTab(KIND[e.kind].tab); };

  const save = () => {
    f.setTried(true);
    if (f.bad.length) { setTimeout(() => { const el = panel.current.querySelector('.bad'); if (el) el.scrollIntoView({ block: 'center' }); }); return; }
    const next = Object.assign({}, d, { name: d.name.trim(), area: d.area.trim() });
    const view = (x) => [['Account name', x.name], ['Legacy code', x.legacy], ['Account type', x.type], ['Category', x.category], ['Status', x.status], ['On sales list', x.salesList ? 'Yes' : 'No'], ['Data quality', x.quality], ['Assignee', x.assignee],
      ['Secondary assignees', (x.second || []).join(', ')], ['Sales region', x.region], ['Address', addressOf(x)], ['Website', x.website], ['Remarks', x.remarks], ['Map position', x.geo ? x.geo.lat.toFixed(5) + ', ' + x.geo.lng.toFixed(5) : '']];
    const was = view(a), lines = view(next).map(([k, v], i) => [k, or(was[i][1]), or(v)]).filter(([, x, y]) => x !== y).map(([k, x, y]) => [k, x + ' → ' + y]);
    if (lines.length) {
      renameAccount(a, next.name);
      Object.assign(a, next, { updated: new Date(TODAY), history: [{ at: new Date(TODAY), by: ME, ti: 'Account Updated', lines }].concat(a.history || []) });
      contacts.forEach((c) => { if (c.account === a.name) c.accountArea = a.area + ', ' + a.region; });
    }
    const n = Object.assign({}, d); f.setD(n); f.setTried(false); setSavedD(n);
  };

  // A module's list, limited to this account and without the columns that would repeat it.
  const listOf = (key, data) => ({ ...MODULES[key], data, cols: MODULES[key].cols.filter((c) => c.label !== 'Account'), filters: MODULES[key].filters.filter(([k]) => k !== 'account' && k !== 'accounts') });
  const LISTS = { contacts: contactsOf(a), deals: own(deals, a), visits: own(visits, a), leads: own(b2bLeads, a), tasks: own(tasks, a) };
  const head = (t) => <h3 className="cl-sec" style={{ margin: '4px 0 -4px' }}>{t}</h3>;
  const noun = (TABS.find((t) => t[0] === tab) || [])[1];

  return (
    <>
      <div className="dl-h">
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
          <button aria-label="Back to accounts" className="dl-b" onClick={back}><Icon name="left" size={22} /></button>
          <h1 className="h1">{'Account #' + a.id}</h1>
          <span className={`pill ${ACC_ST[a.status]}`}>{a.status}</span>
        </div>
      </div>
      <div style={{ padding: '16px 24px 32px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div style={{ flex: '1 1 270px', minWidth: 0 }}>
          <SideCard title={a.name} rows={[
            ['Account Type', a.type], ['Category', or(a.category)], ['Status', a.status], ['Legacy External Code', or(a.legacy)],
            ['In Sales List', a.salesList ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#047857' }}><Icon name="check" size={14} />{'Yes'}</span> : 'No'],
            ['Data Quality', or(a.quality)], ['Assignee', a.assignee], ['Open Deals', String(a.openDeals)]
          ]} />
        </div>
        <div style={{ flex: '999 1 640px', minWidth: 0, boxSizing: 'border-box', background: '#fff', border: '1px solid #E5E7EB', borderRadius: '6px' }}>
          <Tabs tabs={TABS} value={tab} onChange={setTab} label="Account sections" />
          {LISTS[tab] ? (LISTS[tab].length
            ? <ListPage key={tab} embed cfg={listOf(tab, LISTS[tab])} toast={toast} actions={{ ...actions, openRec: (r) => openRec(r.id, tab, tab) }} />
            : <EmptyTab title={'No ' + (tab === 'visits' ? 'activities' : noun.toLowerCase()) + ' yet'} text={'They will show here once they are linked to ' + a.name + '.'} />) : null}
          {tab === 'eng' ? <Engagement events={events} open={openEvent} /> : null}
          {tab === 'trace' ? <Trace events={events} open={openEvent} /> : null}
          {tab === 'details' ? (
            <div style={{ padding: '20px', display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <div style={{ flex: '999 1 340px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <InfoCard title="Account Information" cols={[[
                  ['Address', addressOf(a)], ['Website', or(a.website)], ['Sales Area & Region', a.area + ', ' + a.region], ['Secondary Assignees', (a.second || []).join(', ') || '—'], ['Remarks', a.remarks || 'No remarks']
                ]]} />
                <AuditTrail title="Account History" scroll history={events.map((e, i) => ({ d: fmtD(e.at), t: time(e.at), by: e.by, ti: e.ti, tag: e.kind, lines: e.lines, rm: 'Remarks: ' + (e.rm || 'No remarks'), top: i ? '' : 'top',
                  link: e.kind === 'Account' ? null : { label: 'View ' + e.kind.toLowerCase(), go: () => openEvent(e) } }))} />
              </div>
              <div ref={panel} style={{ flex: '1 1 270px', minWidth: 0, border: '1px solid #E5E7EB', borderRadius: '8px' }}>
                <div style={{ padding: '18px 22px', background: '#EAF8FC', fontSize: '15px', fontWeight: 600, borderRadius: '8px 8px 0 0' }}>{'Update Account'}</div>
                <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  {head('Account information')}
                  {f.text('name', 'Account Name', { req: true })}
                  {f.text('legacy', 'Legacy Code')}
                  {f.pick('type', 'Account Type', ACC_TYPES, { req: true })}
                  {f.pick('category', 'Category', CATEGORIES)}
                  {f.pick('status', 'Status', ACC_STATUS, { req: true })}
                  {f.toggle('salesList', 'On Sales List', d.salesList ? 'Enabled' : 'Disabled')}
                  {f.pick('quality', 'Data Quality', DATA_QUALITY)}
                  {head('Ownership & territory')}
                  {f.pick('assignee', 'Assignee', ASSIGNEES, { req: true })}
                  {f.multi('second', 'Secondary Assignee(s)', ASSIGNEES.filter((x) => x !== d.assignee), 'Select secondary assignees')}
                  {f.pick('region', 'Sales Region', Object.keys(REGIONS), { req: true })}
                  {head('Location details')}
                  {f.text('addr1', 'Address Line 1')}
                  {f.text('addr2', 'Address Line 2')}
                  {f.text('area', 'Area', { req: true })}
                  {f.pick('country', 'Country', Object.keys(GEO), { fixed: true })}
                  {f.pick('state', uae ? 'Emirate' : 'Region', Object.keys(states))}
                  {f.pick('city', 'City', cities, { req: true, disabled: !cities.length, ph: cities.length ? undefined : 'Select ' + (uae ? 'an emirate' : 'a region') + ' first' })}
                  {f.text('pobox', 'P.O. Box')}
                  {f.text('website', 'Website')}
                  {f.area('remarks', 'Remarks')}
                  {f.wrap('geo', 'Location Search', {}, (
                    <LocationPicker id="au-geo" value={d.geo} city={d.city} onChange={f.set('geo')}
                      onPlace={(p) => f.setD((x) => Object.assign({}, x, { geo: { lat: p.lat, lng: p.lng }, area: p.area, country: UAE, state: p.emirate, city: p.city }))} />
                  ))}
                </div>
                <div style={{ padding: '20px 22px 24px', borderTop: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <button type="button" className="btn" onClick={save} style={{ height: '48px', fontSize: '15px' }}>{'Update Account'}</button>
                  {savedD === d ? <span style={{ fontSize: '12px', color: '#047857', textAlign: 'center' }} role="status">{'Account updated. The change is in the Account History.'}</span> : null}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
