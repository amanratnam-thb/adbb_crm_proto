// The Call Logs list: title, tabs, columns, filters, report columns (csv), and what the cards show on phones and tablets. See ListPage.jsx.
import React from 'react';
import { join, call } from '../../../components/cells.jsx';
import { fmtDT } from '../../../data/bdData.js';
import { callLogs, contactOf, fmtDur, linksOfCall } from '../../../data/callLogs.js';
import { RecordLink } from '../../../routing/hooks.jsx';
import { recordPath } from '../../../routing/paths.js';

export const CALL_ST = { Open: 's-fu', Closed: 'p-inv' };
export const callsList = {
  to: (r) => recordPath('cbo', 'calls', r.id),
  title: 'Call Logs', noun: 'Calls', data: callLogs, narrow: true, noScopes: true, statusKey: 'status', tabs: ['Open', 'Closed'],
  search: 'Search by phone, call ID, contact', searchOf: (r) => [r.phone, r.code + r.digits, r.digits, r.id, (contactOf(r) || {}).name].join(' '),
  dateKey: 'at', dateLabel: 'Call date', dateDir: 'past', sort: { key: 'at', dir: -1 },
  filters: [['type', 'Call type'], ['agent', 'Agent'], ['campaign', 'Campaign'], ['disposition', 'Disposition']],
  cols: [
    { label: 'Call ID', cell: (r, c) => <RecordLink c={c} className="lk2 num" style={{ padding: 0, fontWeight: 600 }}>{r.id}</RecordLink> },
    { label: 'Call type', cell: (r) => (r.type === 'Missed' ? <span className="geo">{r.type}</span> : r.type), sort: 'type' },
    { label: 'Mobile number', cell: (r) => <span className="num">{r.phone}</span> },
    { label: 'Contact', cell: (r) => (contactOf(r) || {}).name || '—' },
    { label: 'Call date & time', cell: (r) => fmtDT(r.at), sort: 'at' },
    { label: 'Call duration', cell: (r) => <span className="num">{fmtDur(r.secs)}</span>, sort: 'secs' },
    { label: 'Campaign', cell: (r) => <span className="wrap">{r.campaign}</span> },
    { label: 'Agent', cell: (r) => r.agent || '—', sort: 'agent' },
    { label: 'Links', cell: (r) => { const x = linksOfCall(r); return <>{'Leads: ' + x.leads.length}<br />{'Tasks: ' + x.tasks.length}</>; } },
    { label: 'Status', cell: (r) => <span className={`pill ${CALL_ST[r.status]}`}>{r.status}</span>, sticky: 'r' }
  ],
  csv: [['Call ID', (r) => r.id], ['Call type', (r) => r.type], ['Mobile number', (r) => r.phone], ['Contact', (r) => (contactOf(r) || {}).name], ['Call date & time', (r) => fmtDT(r.at)], ['Duration', (r) => fmtDur(r.secs)], ['Campaign', (r) => r.campaign], ['Agent', (r) => r.agent], ['Leads', (r) => linksOfCall(r).leads.length], ['Tasks', (r) => linksOfCall(r).tasks.length], ['Status', (r) => r.status], ['Disposition', (r) => r.disposition]],
  mobile: {
    dateInHeader: true, search: [['Phone', (r) => [r.phone, r.code + r.digits, r.digits].join(' '), 'e.g. 5583'], ['Contact', (r) => (contactOf(r) || {}).name], ['Call ID', (r) => r.id, 'e.g. 1797391748']],
    card: (r, c) => { const who = contactOf(r), x = linksOfCall(r); return { title: who ? who.name : 'Unknown caller', id: r.id, tags: [[r.type, { Missed: 'p-den', Incoming: 'p-con', Outgoing: 'p-new' }[r.type]], [r.status, 'p-inv']],
      lines: [join(call(r.phone, c), 'Duration: ' + fmtDur(r.secs)), join(r.agent || 'No agent', 'Leads: ' + x.leads.length, 'Tasks: ' + x.tasks.length), r.campaign], foot: { text: fmtDT(r.at) } }; }
  }
};
