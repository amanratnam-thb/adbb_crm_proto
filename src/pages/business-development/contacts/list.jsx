// The Business Development Contacts list: title, tabs, columns, filters, report columns (csv), and what the cards show on phones and tablets. See ListPage.jsx.
import React from 'react';
import { Head, or, call, join } from '../../../components/cells.jsx';
import { contacts } from '../../../data/bdData.js';
import BdContactForm from './ContactForm.jsx';
import { recordPath } from '../../../routing/paths.js';

export const contactsList = {
  to: (r) => recordPath('bd', 'contacts', r.id),
  title: 'Contacts', noun: 'Contacts', data: contacts, create: 'Create Contact', CreateForm: BdContactForm, noScopes: true,
  search: 'Search by name, email, phone, account, role', searchOf: (r) => [r.name, r.email, r.mobile, r.accounts.join(' '), r.role, r.speciality].join(' '), idPh: 'Search by contact ID',
  dateKey: 'created', dateLabel: 'Created date', dateDir: 'past', sort: { key: 'created', dir: -1 },
  filters: [['role', 'Role'], ['accounts', 'Account'], ['speciality', 'Speciality'], ['channel', 'Preferred channel'], ['gender', 'Gender'], ['authority', 'Decision authority']],
  cols: [
    { label: 'Contact', cell: (r, c) => <Head id={r.id} name={r.name} c={c} />, sort: 'name' },
    { label: 'Mobile', cell: (r) => r.mobile },
    { label: 'Email', cell: (r) => or(r.email) },
    { label: 'Role', cell: (r) => or(r.role) },
    { label: 'Account', cell: (r) => <>{r.account}<span className="meta">{r.accountArea}</span>{r.accounts.length > 1 ? <span className="meta" title={r.accounts.slice(1).join(', ')}>{'+' + (r.accounts.length - 1) + ' more'}</span> : null}</> },
    { label: 'Speciality', cell: (r) => or(r.speciality) },
    { label: 'Preferred channel', cell: (r) => r.channel },
    { label: 'Gender', cell: (r) => or(r.gender) },
    { label: 'Decision authority', cell: (r) => or(r.authority) }
  ],
  csv: [['Contact ID', (r) => r.id], ['Name', (r) => r.name], ['Mobile', (r) => r.mobile], ['Email', (r) => r.email], ['Role', (r) => r.role], ['Account', (r) => r.accounts.join('; ')], ['Speciality', (r) => r.speciality], ['Preferred channel', (r) => r.channel], ['Gender', (r) => r.gender], ['Decision authority', (r) => r.authority]],
  mobile: {
    noReport: true,
    card: (r, c) => ({ title: r.name, tags: [[r.status, r.status === 'Active' ? 'p-con' : 'p-inv']], lines: [call(r.mobile, c), r.email, join(r.role, r.speciality)], foot: { icon: 'building', text: 'Account: ' + r.accounts.join(', ') + (r.accounts.length > 1 ? '' : ', ' + r.accountArea.split(',')[0]) } })
  }
};
