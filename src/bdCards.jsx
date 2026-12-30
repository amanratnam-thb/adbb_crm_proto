// What each Business Development list shows on phones and tablets (MobileList.jsx).
//   scopeChips: chips are My / Team / All instead of the statuses   dateInHeader: date filter next to the title, else in the filter sheet
//   noReport: no Send Report button
//   search: [field name, value(r), placeholder]                      card(r, c): title, id, dot, tags, lines, foot, side, action
// c.embed: the list is a tab of an account, so cards are titled by the record instead of the account
import React from 'react';
import { TODAY, contacts, fmtD, fmtDT, STAGE_ST, SUB_ST } from './bdData.js';
import { ACC_ST, LEAD_ST, TASK_ST, OUT_ST, REF_ST } from './bd.jsx';

const DOT = { High: '#E5484D', Medium: '#1AB4D8', Low: '#B0B5BD' };
const dot = (v) => (DOT[v] ? [v, DOT[v]] : null);
const join = (...xs) => { const a = xs.filter(Boolean); return a.length ? a.map((x, i) => <React.Fragment key={i}>{i ? <s>{'|'}</s> : null}{x}</React.Fragment>) : null; };
const call = (n, c) => <button type="button" className="mc-p" onClick={() => c.toast('Calling ' + n + ' is simulated in the prototype')}>{n}</button>;
const due = (d, open) => ({ text: d ? 'Due on: ' + fmtDT(d) : 'No due date', red: !!d && open && d < TODAY });
const person = (r) => contacts.find((x) => (r.contactId ? x.id === r.contactId : x.name === r.contact && x.accounts.includes(r.account))) || {};
const TYPE = { 'Onsite Visit': 'p-con', 'Field Visit': 'p-con', 'Teams Meeting': 'p-pur', CME: 'p-fu', 'Awareness Session': 'p-fu', Event: 'p-fu', Email: 'p-new', Call: 'p-new' };

export const MOBILE = {
  accounts: {
    scopeChips: true, dateInHeader: true, search: [['Account name', (r) => r.name, 'Search by name'], ['Account ID', (r) => r.id, 'e.g. B2BA-00032'], ['Legacy code', (r) => r.legacy, 'e.g. LGC-1040']],
    card: (r, c) => ({ title: r.name, id: r.id, tags: [[r.status, ACC_ST[r.status]]], lines: ['Type: ' + r.type, r.area + ', ' + r.region], foot: { text: 'Created: ' + fmtD(r.created) }, action: { label: 'Create Activity', go: () => c.createVisit(r) } })
  },
  leads: {
    dateInHeader: true, search: [['Lead name', (r) => r.leadName], ['Email', (r) => r.email], ['Contact name', (r) => r.contact], ['Lead ID', (r) => r.id, 'e.g. B2BL-00123']],
    card: (r, c) => ({ title: r.leadName, id: r.id, dot: dot(r.priority), tags: [[r.status, LEAD_ST[r.status]]], lines: [<b>{r.contact}</b>, join(call(r.phone, c), 'Source: ' + r.source), c.embed ? null : r.account], foot: due(r.due, r.status !== 'Converted' && r.status !== 'Disqualified') })
  },
  deals: {
    search: [['Deal name', (r) => r.name], ['Account name', (r) => r.account], ['Deal ID', (r) => r.id, 'e.g. B2BD-00103']],
    card: (r, c) => ({ title: c.embed ? r.name : r.account, id: r.id, tags: [[r.stage, STAGE_ST[r.stage]], [r.sub, SUB_ST[r.sub]]], lines: [c.embed ? null : 'Deal: ' + r.name, join('Type: ' + r.type, r.value == null ? null : 'Value: ' + r.currency + ' ' + r.value.toLocaleString('en-US'))],
      foot: { text: 'Expected close: ' + fmtD(r.close) }, side: r.prob == null ? null : <span className="mc-v" title="Win probability">{r.prob + '%'}</span> })
  },
  contacts: {
    noReport: true,
    card: (r, c) => ({ title: r.name, tags: [[r.status, r.status === 'Active' ? 'p-con' : 'p-inv']], lines: [call(r.mobile, c), r.email, join(r.role, r.speciality)], foot: { icon: 'building', text: 'Account: ' + r.accounts.join(', ') + (r.accounts.length > 1 ? '' : ', ' + r.accountArea.split(',')[0]) } })
  },
  visits: {
    search: [['Summary', (r) => [r.type, r.remarks].join(' '), 'Type or remarks'], ['Account', (r) => r.account], ['Assignee', (r) => r.assignee], ['Activity ID', (r) => r.id, 'e.g. B2BV-00125']],
    card: (r, c) => ({ title: c.embed ? r.type : r.account, id: r.id, tags: c.embed ? [] : [[r.type, TYPE[r.type]]], lines: [join(r.contact, person(r).role), <em>{'Checked in: ' + fmtDT(r.checkIn)}</em>, r.distance != null && r.distance > 5 ? <span className="geo">{r.distance.toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' km from the account'}</span> : null],
      foot: r.checkOut ? { text: 'Checked out: ' + fmtDT(r.checkOut) } : null, side: r.outcome ? <span className={`mt ${OUT_ST[r.outcome]}`}>{r.outcome}</span> : null, action: r.checkOut ? null : { label: 'Check Out', red: true, go: () => c.checkOut(r) } })
  },
  tasks: {
    dateInHeader: true, search: [['Task name', (r) => r.name], ['Account name', (r) => r.account], ['Task ID', (r) => r.id, 'e.g. B2BT-00101']],
    card: (r, c) => ({ title: c.embed ? r.name : r.account, id: r.id, dot: dot(r.priority), tags: [[r.status, TASK_ST[r.status]]], lines: [join('Type: ' + r.type, r.contact !== '—' ? r.contact : null), c.embed ? null : 'Title: ' + r.name], foot: due(r.due, r.status === 'Pending' || r.status === 'In Progress') })
  },
  referral: {
    dateInHeader: true, search: [['Name', (r) => r.name], ['Phone', (r) => r.phone], ['MRN', (r) => r.mrn, 'e.g. MRN-204118'], ['Lead ID', (r) => r.id, 'e.g. 2448']],
    card: (r, c) => ({ title: r.name, id: r.id, dot: dot(r.priority), tags: [[r.status, REF_ST[r.status]]], lines: [join(call(r.phone, c), r.weeks + ' weeks'), r.hospital, 'Source: ' + r.source], foot: due(r.due, ['New', 'Valid', 'Follow Up'].includes(r.status)) })
  }
};
