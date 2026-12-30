// The Business Development Leads list: title, tabs, columns, filters, report columns (csv), and what the cards show on phones and tablets. See ListPage.jsx.
import React from 'react';
import { Head, or, Person, Pill, dot, join, call, due } from '../../../components/cells.jsx';
import { b2bLeads, fmtDT, LEAD_ST } from '../../../data/bdData.js';
import BdLeadForm from './LeadForm.jsx';

export const leadsList = {
  title: 'Leads', noun: 'Leads', data: b2bLeads, create: 'Create Lead', CreateForm: BdLeadForm, statusKey: 'status', tabs: ['New', 'Contacted', 'Qualified', 'Converted', 'Disqualified'],
  search: 'Search by lead name, email, contact', searchOf: (r) => [r.leadName, r.email, r.contact, r.account].join(' '), idPh: 'Search by lead ID',
  dateKey: 'created', dateLabel: 'Created date', dateDir: 'past', sort: { key: 'created', dir: -1 },
  filters: [['source', 'Source'], ['channel', 'Lead channel'], ['interest', 'Interest area'], ['assignee', 'Assignee'], ['account', 'Account']],
  cols: [
    { label: 'Lead', cell: (r, c) => <Head id={r.id} name={r.leadName} meta={r.email} c={c} /> },
    { label: 'Contact', cell: (r) => <>{r.contact}<span className="meta">{r.phone}</span></> },
    { label: 'Account', cell: (r) => <span className="wrap">{r.account}</span> },
    { label: 'Source', cell: (r) => r.source },
    { label: 'Lead channel', cell: (r) => r.channel },
    { label: 'Interest area', cell: (r) => or(r.interest) },
    { label: 'Assignee', cell: (r) => <Person name={r.assignee} /> },
    { label: 'Created', cell: (r) => fmtDT(r.created), sort: 'created' },
    { label: 'Due', cell: (r) => fmtDT(r.due), sort: 'due' },
    { label: 'Status', cell: (r) => <Pill v={r.status} map={LEAD_ST} />, sticky: 'r' }
  ],
  csv: [['Lead ID', (r) => r.id], ['Lead', (r) => r.leadName], ['Email', (r) => r.email], ['Contact', (r) => r.contact], ['Phone', (r) => r.phone], ['Account', (r) => r.account], ['Source', (r) => r.source], ['Channel', (r) => r.channel], ['Interest', (r) => r.interest], ['Assignee', (r) => r.assignee], ['Created', (r) => fmtDT(r.created)], ['Due', (r) => fmtDT(r.due)], ['Status', (r) => r.status]],
  mobile: {
    dateInHeader: true, search: [['Lead name', (r) => r.leadName], ['Email', (r) => r.email], ['Contact name', (r) => r.contact], ['Lead ID', (r) => r.id, 'e.g. B2BL-00123']],
    card: (r, c) => ({ title: r.leadName, id: r.id, dot: dot(r.priority), tags: [[r.status, LEAD_ST[r.status]]], lines: [<b>{r.contact}</b>, join(call(r.phone, c), 'Source: ' + r.source), c.embed ? null : r.account], foot: due(r.due, r.status !== 'Converted' && r.status !== 'Disqualified') })
  }
};
