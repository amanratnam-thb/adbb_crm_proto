// The Referral Leads list: title, tabs, columns, filters, report columns (csv), and what the cards show on phones and tablets. See ListPage.jsx.
import React from 'react';
import { Head, or, Tags, Person, Prio, Pill, dot, join, call, due } from '../../../components/cells.jsx';
import { referralLeads, fmtDT, REF_ST } from '../../../data/bdData.js';

export const referralList = {
  title: 'Referral Leads', noun: 'Referral Leads', data: referralLeads, statusKey: 'status', tabs: ['New', 'Valid', 'Follow Up', 'Converted', 'Denied', 'Invalid'],
  search: 'Search by name, phone, MRN', searchOf: (r) => [r.name, r.phone, r.mrn].join(' '), idPh: 'Search by lead ID',
  dateKey: 'created', dateLabel: 'Created date', dateDir: 'past', sort: { key: 'created', dir: -1 },
  filters: [['hospital', 'Hospital'], ['source', 'Source'], ['opps', 'Opportunity'], ['assignee', 'Assignee'], ['priority', 'Priority']],
  cols: [
    { label: 'Expectant mother', cell: (r, c) => <><Head id={r.id} name={r.name} meta={r.phone + ' · ' + r.weeks + ' wks'} c={c} />{r.mrn ? <span className="meta">{r.mrn}</span> : null}</> },
    { label: 'Hospital', cell: (r) => <span className="wrap">{r.hospital}</span> },
    { label: 'Source', cell: (r) => r.source },
    { label: 'Sub source', cell: (r) => or(r.subSource) },
    { label: 'Campaign', cell: (r) => or(r.campaign) },
    { label: 'Event', cell: (r) => r.event },
    { label: 'Opportunities', cell: (r) => <Tags items={r.opps} /> },
    { label: 'Assignee', cell: (r) => <Person name={r.assignee} /> },
    { label: 'Created', cell: (r) => fmtDT(r.created), sort: 'created' },
    { label: 'Due', cell: (r) => fmtDT(r.due), sort: 'due' },
    { label: 'Priority', cell: (r) => <Prio v={r.priority} />, sort: 'prioN' },
    { label: 'Status', cell: (r) => <Pill v={r.status} map={REF_ST} />, sticky: 'r' }
  ],
  csv: [['Lead ID', (r) => r.id], ['Name', (r) => r.name], ['Phone', (r) => r.phone], ['MRN', (r) => r.mrn], ['Weeks', (r) => r.weeks], ['Hospital', (r) => r.hospital], ['Source', (r) => r.source], ['Sub source', (r) => r.subSource], ['Campaign', (r) => r.campaign], ['Event', (r) => r.event], ['Opportunities', (r) => r.opps.join('; ')], ['Assignee', (r) => r.assignee], ['Created', (r) => fmtDT(r.created)], ['Due', (r) => fmtDT(r.due)], ['Priority', (r) => r.priority], ['Status', (r) => r.status]],
  mobile: {
    dateInHeader: true, search: [['Name', (r) => r.name], ['Phone', (r) => r.phone], ['MRN', (r) => r.mrn, 'e.g. MRN-204118'], ['Lead ID', (r) => r.id, 'e.g. 2448']],
    card: (r, c) => ({ title: r.name, id: r.id, dot: dot(r.priority), tags: [[r.status, REF_ST[r.status]]], lines: [join(call(r.phone, c), r.weeks + ' weeks'), r.hospital, 'Source: ' + r.source], foot: due(r.due, ['New', 'Valid', 'Follow Up'].includes(r.status)) })
  }
};
