// Call Logs: the list page and the call details page. A call is Open until an agent disposes it.
import React, { useEffect, useState } from 'react';
import { Icon, FilterButton, useDismiss } from './ui.jsx';
import { Field, Pick, PhoneField } from './form.jsx';
import { Tabs, Transactions, ActivityHistory, EmptyTab } from './parts.jsx';
import { ListPage, DateRange, inRange, saveTask } from './bd.jsx';
import CreateTask from './CreateTask.jsx';
import CreateContact from './CreateContact.jsx';
import { ME, TODAY, fmtDT } from './bdData.js';
import { contacts, contactsByPhone } from './contacts.js';
import { localDigits, maskPhone } from './phone.js';
import { callLogs, contactOf, linksOf, linksOfCall, traceOf, appointmentsOf, fmtDur, DISPOSITIONS, NO_CONTACT } from './callLogs.js';

const ST = { Open: 's-fu', Closed: 'p-inv' };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (d) => String(d.getDate()).padStart(2, '0') + ' ' + MON[d.getMonth()] + '’' + String(d.getFullYear()).slice(2);
const time = (d, secs) => d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: secs ? '2-digit' : undefined });
// "Today" is fixed in the prototype, so new activity uses it with the current time.
const now = () => { const n = new Date(), d = new Date(TODAY); d.setHours(n.getHours(), n.getMinutes(), n.getSeconds()); return d; };
const aed = (n) => 'AED ' + Math.round(n || 0).toLocaleString('en-US');
const TK_ST = { 'Open': 'p-new', 'In Progress': 'p-fu', 'On Hold': 'p-pur', 'Completed': 'p-con', 'Cancelled': 'p-inv' };

function CreateMenu({ onLead, onTask }) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, setOpen);
  const item = (icon, label, fn) => <li role="menuitem" className="mi" onMouseDown={(e) => { e.preventDefault(); setOpen(false); fn(); }}><Icon name={icon} size={14} />{label}</li>;
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" className="btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="plus" size={14} width={2.4} />{'Create Lead/Task'}</button>
      {open ? <ul role="menu" className="menu" style={{ left: 'auto', minWidth: '160px' }}>{item('userplus', 'Create Lead', onLead)}{item('task', 'Create Task', onTask)}</ul> : null}
    </div>
  );
}

const CFG = {
  title: 'Call Logs', data: callLogs, narrow: true, noScopes: true, statusKey: 'status', tabs: ['Open', 'Closed'],
  search: 'Search by phone, call ID, contact', searchOf: (r) => [r.phone, r.code + r.digits, r.digits, r.id, (contactOf(r) || {}).name].join(' '),
  dateKey: 'at', dateLabel: 'Call date', dateDir: 'past', sort: { key: 'at', dir: -1 },
  filters: [['type', 'Call type'], ['agent', 'Agent'], ['campaign', 'Campaign'], ['disposition', 'Disposition']],
  cols: [
    { label: 'Call ID', cell: (r, c) => <button className="lk2 num" style={{ padding: 0, fontWeight: 600 }} onClick={() => c.openCall(r.id)}>{r.id}</button> },
    { label: 'Call type', cell: (r) => (r.type === 'Missed' ? <span className="geo">{r.type}</span> : r.type), sort: 'type' },
    { label: 'Mobile number', cell: (r) => <span className="num">{r.phone}</span> },
    { label: 'Contact', cell: (r) => (contactOf(r) || {}).name || '—' },
    { label: 'Call date & time', cell: (r) => fmtDT(r.at), sort: 'at' },
    { label: 'Call duration', cell: (r) => <span className="num">{fmtDur(r.secs)}</span>, sort: 'secs' },
    { label: 'Campaign', cell: (r) => <span className="wrap">{r.campaign}</span> },
    { label: 'Agent', cell: (r) => r.agent || '—', sort: 'agent' },
    { label: 'Links', cell: (r) => { const x = linksOfCall(r); return <>{'Leads: ' + x.leads.length}<br />{'Tasks: ' + x.tasks.length}</>; } },
    { label: 'Status', cell: (r) => <span className={`pill ${ST[r.status]}`}>{r.status}</span>, sticky: 'r' }
  ],
  csv: [['Call ID', (r) => r.id], ['Call type', (r) => r.type], ['Mobile number', (r) => r.phone], ['Contact', (r) => (contactOf(r) || {}).name], ['Call date & time', (r) => fmtDT(r.at)], ['Duration', (r) => fmtDur(r.secs)], ['Campaign', (r) => r.campaign], ['Agent', (r) => r.agent], ['Leads', (r) => linksOfCall(r).leads.length], ['Tasks', (r) => linksOfCall(r).tasks.length], ['Status', (r) => r.status], ['Disposition', (r) => r.disposition]]
};

export function CallList({ onOpen, onCreateLead, notify }) {
  const [task, setTask] = useState(false);
  return (
    <>
      <ListPage cfg={CFG} toast={notify} actions={{ openCall: onOpen }} action={<CreateMenu onLead={() => onCreateLead(null)} onTask={() => setTask(true)} />} />
      {task ? <CreateTask me={ME} onClose={() => setTask(false)} onCreate={(t) => { notify(saveTask(t)); setTask(false); }} /> : null}
    </>
  );
}

function Dispose({ call, hasContact, onClose, onSave }) {
  const [d, setD] = useState({ disposition: '', remarks: '' });
  const [tried, setTried] = useState(false);
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [onClose]);
  const err = !d.disposition ? 'Select a disposition' : (!hasContact && !NO_CONTACT.includes(d.disposition) ? 'Select a contact on the call first' : '');
  return (
    <div className="ov dr" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="md dr" style={{ maxWidth: '480px' }} role="dialog" aria-modal="true" aria-labelledby="dc-title" noValidate onSubmit={(e) => { e.preventDefault(); setTried(true); if (!err) onSave(d); }}>
        <div className="cl-hd">
          <div><h2 id="dc-title">{'Dispose Call'}</h2><span className="meta">{'#' + call.id + ' · ' + call.phone}</span></div>
          <button type="button" className="ib" aria-label="Close" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        <div className="dr-bd" style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <Field id="dc-d" label="Disposition" req>
            <Pick id="dc-d" value={d.disposition} onChange={(v) => setD(Object.assign({}, d, { disposition: v }))} ph="Select disposition" opts={DISPOSITIONS} bad={tried && !!err} />
            {tried && err ? <span className="ferr" role="alert">{err}</span> : null}
          </Field>
          <Field id="dc-r" label="Remarks"><textarea id="dc-r" className="in ta" style={{ height: '110px' }} placeholder="What was discussed (optional)" value={d.remarks} onChange={(e) => setD(Object.assign({}, d, { remarks: e.target.value }))} /></Field>
        </div>
        <div style={{ padding: '14px 24px', borderTop: '1px solid #E5E7EB', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="button" className="btn2" onClick={onClose}>{'Cancel'}</button>
          <button type="submit" className="btn">{'Dispose Call'}</button>
        </div>
      </form>
    </div>
  );
}

// Leads or tasks on the number, with contact, created date and field filters.
function Associated({ kind, phone, people, leads, tasks, leadById, onOpenLead }) {
  const [who, setWho] = useState('');
  const [range, setRange] = useState('all');
  const [f, setF] = useState({});
  const isLead = kind === 'leads';
  const mine = leads.filter((l) => !who || l.contactId === who);
  const all = isLead ? mine.map((l) => { const x = leadById(l.id); return Object.assign({}, x, { on: new Date(x.created.replace(',', '')) }); })
    : tasks.filter((t) => mine.some((l) => l.lid === t.leadId)).map((t) => Object.assign({}, t, { on: t.created }));
  const rows = all.filter((r) => inRange(r.on, range) && Object.keys(f).every((k) => !(f[k] || []).length || f[k].includes(r[k])));
  const uniq = (k) => Array.from(new Set(all.map((r) => r[k]).filter(Boolean))).sort();
  const fields = (isLead ? [['status', 'Lead status'], ['source', 'Lead source'], ['assignee', 'Assignee']] : [['status', 'Status'], ['type', 'Task type'], ['assignee', 'Assignee']]).map(([key, label]) => ({ key, label, options: uniq(key) }));
  return (
    <>
      <div className="asc-b">
        <b>{'All ' + kind + ' associated with ' + phone}</b>
        <div style={{ width: '190px' }}><Pick id="as-c" value={who} onChange={(v) => setWho(v === 'all' ? '' : v)} ph="All contacts" opts={(who ? [{ value: 'all', label: 'All contacts' }] : []).concat(people.map((c) => ({ value: c.id, label: c.name })))} /></div>
        <DateRange label="Created date" dir="past" value={range} onChange={setRange} />
        <FilterButton fields={fields} applied={f} onApply={setF} />
      </div>
      {rows.length ? (
        <div style={{ margin: '14px', border: '1px solid #E5E7EB', borderRadius: '8px', overflowX: 'auto' }}>
          <table className="t">
            <thead><tr>{(isLead ? ['Lead', 'Status', 'Sub-status', 'Source', 'Assignee', 'Created on'] : ['Task', 'Related lead', 'Status', 'Assignee', 'Created on', 'Due by']).map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (isLead ? (
                <tr key={r.id}><td><button className="lid" onClick={() => onOpenLead(r.id)}>{r.lid}</button><button className="lnk" onClick={() => onOpenLead(r.id)}>{r.name}</button></td><td><span className={`pill ${r.cls}`}>{r.status}</span></td><td>{r.subStatusD}</td><td>{r.source}</td><td>{r.assignee}</td><td>{fmtDT(r.on)}</td></tr>
              ) : (
                <tr key={r.id}><td><b style={{ fontWeight: 600 }}>{r.type}</b><span className="meta">{r.id}</span></td><td>{r.leadName}<span className="meta">{r.leadId}</span></td><td><span className={`pill ${TK_ST[r.status]}`}>{r.status}</span></td><td>{r.assignee}</td><td>{fmtDT(r.on)}</td><td>{fmtDT(r.due)}</td></tr>
              )))}
            </tbody>
          </table>
        </div>
      ) : <EmptyTab title="No records found" text={all.length ? 'Try adjusting your filters or search criteria.' : 'There are no ' + kind + ' on this number yet.'} />}
    </>
  );
}

export function CallDetail({ id, back, notify, leadById, onOpenLead, onCreateLead }) {
  const call = callLogs.find((c) => c.id === id) || callLogs[0];
  const [, bump] = useState(0);
  const [tab, setTab] = useState('details');
  const [sub, setSub] = useState('leads');
  const [ph, setPh] = useState({ code: call.code, phone: call.digits });
  const [at, setAt] = useState({ code: call.code, digits: call.digits }); // number last searched
  const [mrn, setMrn] = useState('');
  const [mrnErr, setMrnErr] = useState('');
  const [modal, setModal] = useState(''); // '' | 'contact' | 'task' | 'dispose'

  const closed = call.status === 'Closed', digits = localDigits(ph.phone, ph.code);
  const people = contactsByPhone(at.code, at.digits), who = contactOf(call), phone = maskPhone(at.code, at.digits);
  const { leads, tasks } = linksOf(people), appts = appointmentsOf(leads);
  const log = (ti, rm) => { call.log.unshift({ at: now(), ti, rm, by: 'You' }); bump((n) => n + 1); };
  const link = (cid) => { if (cid === call.contactId) return; call.contactId = cid; log('Contact Linked', contactOf(call).name); };
  const search = () => { setAt({ code: ph.code, digits }); };
  const searchMrn = () => {
    const c = contacts.find((x) => x.mrn && x.mrn.toLowerCase().replace(/^mrn-/, '') === mrn.trim().toLowerCase().replace(/^mrn-/, ''));
    setMrnErr(c ? '' : 'No patient with this MRN');
    if (c) { setPh({ code: c.code, phone: c.digits }); setAt({ code: c.code, digits: c.digits }); link(c.id); }
  };
  const save = (d) => { Object.assign(call, { status: 'Closed' }, d); log('Call Disposed', d.disposition + (d.remarks.trim() ? '. ' + d.remarks.trim() : '')); setModal(''); notify('Call disposed as ' + d.disposition.toLowerCase()); };
  const newLead = () => onCreateLead(who || { id: '', code: at.code, digits: at.digits, email: '', eid: '' });
  const txs = !who ? [] : leads.filter((l) => l.contactId === who.id).map((l) => leadById(l.id)).filter((l) => l.plan).map((l) => {
    const pub = /^Public/.test(l.plan), paid = l.payment === 'Done';
    return { ref: l.txRef || 'TXN-' + l.lid.slice(3), date: l.bkDate || '—', desc: 'Cord blood banking · ' + l.plan, amt: aed(l.amt), status: paid ? 'Paid' : (pub ? 'No charge' : 'Link sent'), cls: paid ? 'p-con' : (pub ? 'p-inv' : 'p-fu') };
  });
  const history = call.log.map((e, i) => ({ d: day(e.at), t: time(e.at), ti: e.ti, fl: '', rm: e.rm, by: e.by, top: i ? '' : 'top' }));
  const facts = [['Call Type', call.type], ['Call Time', fmtDT(call.at)], ['Duration', fmtDur(call.secs)], ['Agent', call.agent || '—'], ['Host ID', call.host], ['Campaign', call.campaign], ['Source', call.source]].concat(closed ? [['Disposition', call.disposition]] : []);

  return (
    <>
      <div style={{ background: '#fff', borderBottom: '1px solid #E5E7EB', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <button aria-label="Back to call logs" onClick={back} style={{ border: 0, background: 'none', color: '#374151', cursor: 'pointer', display: 'flex', padding: '4px' }}><Icon name="left" size={22} /></button>
          <h1 className="num" style={{ margin: 0, fontSize: '20px', fontWeight: 500, color: '#1F2937' }}>{'Call Log #' + call.id}</h1>
          <span className={`pill ${ST[call.status]}`}>{call.status}</span>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn2" disabled={closed} style={closed ? { opacity: 0.5, cursor: 'not-allowed' } : null} title={closed ? 'This call is already closed' : undefined} onClick={() => setModal('dispose')}><Icon name="edit" size={14} />{'Dispose Call'}</button>
          <CreateMenu onLead={newLead} onTask={() => setModal('task')} />
        </div>
      </div>
      <div style={{ padding: '16px 24px 32px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div style={{ flex: '1 1 270px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ background: '#EAF8FC', border: '1px solid #C9EEF7', borderRadius: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 18px', borderBottom: '1px solid #C9EEF7' }}>
              <div><b className="num" style={{ fontSize: '15px', fontWeight: 600 }}>{call.phone}</b>{who ? <span className="meta">{who.name}</span> : null}</div>
              <button type="button" className="call-b" aria-label={'Call ' + call.phone} onClick={() => notify('Calling ' + call.phone + ' is simulated in the prototype')}><Icon name="phone" size={16} /></button>
            </div>
            <div style={{ padding: '8px 18px 12px' }}>{facts.map(([l, x]) => <div key={l} className="kv"><span>{l}</span><span>{x}</span></div>)}</div>
          </div>
          <div className="dsp">
            <div className="dsp-h"><Icon name="calendar" size={16} color="#0E7490" />{'Upcoming Appointments'}</div>
            {appts.length ? appts.map((a, i) => <div key={i} className="dsp-i"><b style={{ fontWeight: 600 }}>{a.what}</b><span className="meta">{a.when}</span><span className="meta">{a.who + ' · ' + a.where}</span></div>) : <div className="dsp-e">{'No upcoming appointments'}</div>}
          </div>
        </div>
        <div style={{ flex: '999 1 640px', minWidth: 0, background: '#fff', border: '1px solid #E5E7EB', borderRadius: '6px' }}>
          <Tabs tabs={[['details', 'Call Log Details'], ['tx', 'Transactions'], ['act', 'Activity History'], ['trace', 'Trace']]} value={tab} onChange={setTab} label="Call sections" />
          {tab === 'tx' ? (who ? <Transactions txs={txs} name={who.name} /> : <EmptyTab title="No contact selected" text="Select a contact in Call Log Details to see their transactions." />) : null}
          {tab === 'act' ? <ActivityHistory history={history} /> : null}
          {tab === 'trace' ? (
            <div style={{ padding: '20px' }}><div style={{ border: '1px solid #E5E7EB', borderRadius: '8px', overflowX: 'auto' }}>
              <table className="t"><thead><tr><th scope="col">{'Time'}</th><th scope="col">{'Event'}</th><th scope="col">{'Details'}</th></tr></thead>
                <tbody>{traceOf(call).map((e, i) => <tr key={i}><td className="num">{time(e.at, true)}</td><td>{e.event}</td><td>{e.detail}</td></tr>)}</tbody></table>
            </div></div>
          ) : null}
          {tab === 'details' ? (
            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="cs-g">
                <Field id="cs-ph" label="Search Patient by Number" req>
                  <PhoneField id="cs-ph" code={ph.code} phone={ph.phone} onCode={(v) => setPh(Object.assign({}, ph, { code: v }))} onPhone={(v) => setPh(Object.assign({}, ph, { phone: v }))} onSearch={search} canSearch={digits.length >= 8} />
                </Field>
                <Field id="cs-mrn" label="Search MRN">
                  <div className={`phn ${mrnErr ? 'bad' : ''}`}>
                    <input id="cs-mrn" placeholder="MRN-XXXXXX" autoComplete="off" value={mrn} onChange={(e) => { setMrn(e.target.value); setMrnErr(''); }} onKeyDown={(e) => { if (e.key === 'Enter' && mrn.trim()) searchMrn(); }} />
                    <button type="button" className="phn-b" aria-label="Search MRN" disabled={!mrn.trim()} onClick={searchMrn}><Icon name="search" size={14} /></button>
                  </div>
                  {mrnErr ? <span className="ferr" role="alert">{mrnErr}</span> : null}
                </Field>
                <Field id="cs-ct" label="Select Contact" req action={<button type="button" className="fl-a" onClick={() => setModal('contact')}><Icon name="plus" size={12} />{'Add new contact'}</button>}>
                  <Pick id="cs-ct" value={people.some((c) => c.id === call.contactId) ? call.contactId : ''} onChange={link} ph={people.length ? 'Select contact' : 'No contacts on this number'} disabled={!people.length} opts={people.map((c) => ({ value: c.id, label: c.name + (c.mrn ? ' · ' + c.mrn : '') }))} />
                  <span className="fl-h" role="status">{people.length ? people.length + (people.length === 1 ? ' contact' : ' contacts') + ' found on the number' : 'Add a new contact to link this call'}</span>
                </Field>
              </div>
              <div style={{ border: '1px solid #E5E7EB', borderRadius: '8px' }}>
                <Tabs tabs={[['leads', 'Associated Leads (' + leads.length + ')'], ['tasks', 'Associated Tasks (' + tasks.length + ')']]} value={sub} onChange={setSub} label="Associated records" />
                <Associated key={sub + phone} kind={sub} phone={phone} people={people} leads={leads} tasks={tasks} leadById={leadById} onOpenLead={onOpenLead} />
              </div>
            </div>
          ) : null}
        </div>
      </div>
      {modal === 'contact' ? <CreateContact initial={{ code: at.code, phone: at.digits }} onClose={() => setModal('')} onCreate={(c) => { setModal(''); setPh({ code: c.code, phone: c.digits }); setAt({ code: c.code, digits: c.digits }); link(c.id); notify('Contact created for ' + c.name); }} /> : null}
      {modal === 'task' ? <CreateTask me={ME} leadId={(leads.find((l) => who && l.contactId === who.id) || leads[0] || {}).lid} onClose={() => setModal('')} onCreate={(t) => { notify(saveTask(t)); setModal(''); }} /> : null}
      {modal === 'dispose' ? <Dispose call={call} hasContact={!!who} onClose={() => setModal('')} onSave={save} /> : null}
    </>
  );
}
