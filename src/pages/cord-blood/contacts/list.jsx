// The Cord Blood Contacts (patients) list: title, tabs, columns, filters, report columns (csv), and what the cards show on phones and tablets. See ListPage.jsx.
import React from 'react';
import { or, fmtDob, join, call } from '../../../components/cells.jsx';
import { fmtD } from '../../../data/bdData.js';
import { contacts, leadsOf } from '../../../data/contacts.js';
import CreateContact from './CreateContact.jsx';
import { RecordLink } from '../../../routing/hooks.jsx';

const born = (s) => (s ? 'Born ' + fmtD(new Date(s + 'T00:00')) : '');

export const patientsList = {
  title: 'Contacts', noun: 'Contacts', data: contacts, create: 'Create Contact', CreateForm: CreateContact, save: (c) => 'Contact created for ' + c.name, noScopes: true,
  search: 'Search by name, phone, email, MRN', searchOf: (r) => [r.name, r.phone, r.digits, r.email, r.mrn, r.eid].join(' '),
  dateKey: 'created', dateLabel: 'Created date', dateDir: 'past', sort: { key: 'created', dir: -1 },
  filters: [['nationality', 'Nationality'], ['emirate', 'Emirate'], ['city', 'City'], ['gender', 'Gender']],
  cols: [
    { label: 'Contact name', cell: (r, c) => <RecordLink c={c} className="lnk">{r.name}</RecordLink>, sort: 'name' },
    { label: 'Phone no.', cell: (r) => <span className="num">{r.phone}</span> },
    { label: 'MRN', cell: (r) => or(r.mrn) },
    { label: 'Emirates ID', cell: (r) => <span className="num">{or(r.eid)}</span> },
    { label: 'Email', cell: (r) => or(r.email) },
    { label: 'Gender', cell: (r) => or(r.gender) },
    { label: 'DOB', cell: (r) => fmtDob(r.dob), sort: 'dob' },
    { label: 'Nationality', cell: (r) => or(r.nationality), sort: 'nationality' },
    { label: 'City', cell: (r) => or(r.city), sort: 'city' },
    { label: 'Emirate', cell: (r) => or(r.emirate), sort: 'emirate' },
    { label: 'Created on', cell: (r) => fmtD(r.created), sort: 'created' },
    { label: '', cell: (r, c) => { const n = leadsOf(r).length; return <span style={{ display: 'inline-flex', gap: '12px' }}><button className="lk2" onClick={() => c.createLead(r)}>{'Create lead'}</button><button className="lk2" disabled={!n} title={n ? undefined : 'Create a lead first: tasks are linked to a lead'} onClick={() => c.createTask(r)}>{'Create task'}</button></span>; }, sticky: 'r' }
  ],
  csv: [['Name', (r) => r.name], ['Phone', (r) => r.phone], ['MRN', (r) => r.mrn], ['Emirates ID', (r) => r.eid], ['Email', (r) => r.email], ['Gender', (r) => r.gender], ['DOB', (r) => r.dob], ['Nationality', (r) => r.nationality], ['City', (r) => r.city], ['Emirate', (r) => r.emirate], ['Created on', (r) => fmtD(r.created)]],
  mobile: {
    noReport: true,
    card: (r, c) => ({ title: r.name, tags: [[r.mrn, 'p-inv']], lines: [join(call(r.phone, c), r.city), r.email, join(r.gender, born(r.dob), r.nationality)],
      more: leadsOf(r).length ? { label: 'Add Task', go: () => c.createTask(r) } : null, action: { label: 'Create Lead', go: () => c.createLead(r) } })
  }
};
