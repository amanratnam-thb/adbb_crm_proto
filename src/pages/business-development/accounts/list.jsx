// The Accounts list: title, tabs, columns, filters, report columns (csv), and what the cards show on phones and tablets. See ListPage.jsx.
import React from 'react';
import { Head, or, Pill, Person } from '../../../components/cells.jsx';
import { accounts, ACC_ST, fmtDT, fmtD } from '../../../data/bdData.js';
import BdAccountForm from './AccountForm.jsx';
import { recordPath } from '../../../routing/paths.js';

export const accountsList = {
  to: (r) => recordPath('bd', 'accounts', r.id),
  title: 'Accounts', noun: 'Accounts', data: accounts, create: 'Create Account', CreateForm: BdAccountForm, statusKey: 'status', tabs: ['Prospect', 'Empanelling', 'Active Contracted', 'Inactive'],
  search: 'Search by account name, region, area', searchOf: (r) => [r.name, r.region, r.area].join(' '), idPh: 'Search by account ID',
  dateKey: 'created', dateLabel: 'Created date', dateDir: 'past', sort: { key: 'updated', dir: -1 },
  filters: [['type', 'Type'], ['category', 'Category'], ['status', 'Status'], ['assignee', 'Assignee'], ['region', 'Region'], ['area', 'Sales area']],
  cols: [
    { label: 'Account', cell: (r, c) => <Head id={r.id} name={r.name} c={c} />, sort: 'name' },
    { label: 'Type', cell: (r) => r.type, sort: 'type' },
    { label: 'Category', cell: (r) => or(r.category), sort: 'category' },
    { label: 'Status', cell: (r) => <Pill v={r.status} map={ACC_ST} />, sort: 'status' },
    { label: 'Assignee', cell: (r) => <Person name={r.assignee} /> },
    { label: 'Region', cell: (r) => r.region },
    { label: 'Sales area', cell: (r) => r.area },
    { label: 'Created date', cell: (r) => fmtDT(r.created), sort: 'created' },
    { label: 'Last updated', cell: (r) => fmtDT(r.updated), sort: 'updated' },
    { label: 'Open deals', cell: (r) => <span className="num">{r.openDeals}</span>, sort: 'openDeals' },
    { label: '', cell: (r, c) => <button className="lk2" onClick={() => c.createVisit(r)}>{'Create activity'}</button>, sticky: 'r' }
  ],
  csv: [['Account ID', (r) => r.id], ['Account', (r) => r.name], ['Type', (r) => r.type], ['Category', (r) => r.category], ['Status', (r) => r.status], ['Assignee', (r) => r.assignee], ['Region', (r) => r.region], ['Sales area', (r) => r.area], ['Created', (r) => fmtDT(r.created)], ['Last updated', (r) => fmtDT(r.updated)], ['Open deals', (r) => r.openDeals]],
  mobile: {
    scopeChips: true, dateInHeader: true, search: [['Account name', (r) => r.name, 'Search by name'], ['Account ID', (r) => r.id, 'e.g. B2BA-00032'], ['Legacy code', (r) => r.legacy, 'e.g. LGC-1040']],
    card: (r, c) => ({ title: r.name, id: r.id, tags: [[r.status, ACC_ST[r.status]]], lines: ['Type: ' + r.type, r.area + ', ' + r.region], foot: { text: 'Created: ' + fmtD(r.created) }, action: { label: 'Create Activity', go: () => c.createVisit(r) } })
  }
};
