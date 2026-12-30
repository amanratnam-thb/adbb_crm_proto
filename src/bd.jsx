// Business Development workspace: one generic list page driven by per-module configs. Create forms are in bdForms.jsx.
import React, { useEffect, useState } from 'react';
import { Select, FilterButton, Icon, Pager, useDismiss } from './ui.jsx';
import { ME, TEAM, TODAY, fmtD, fmtDT, accounts, contacts, b2bLeads, deals, visits, tasks, referralLeads, STAGES, STAGE_ST, SUB_ST, GEO_TYPES } from './bdData.js';
import DealDetail from './DealDetail.jsx';
import ContactDetail from './ContactDetail.jsx';
import AccountDetail from './AccountDetail.jsx';
import MobileList, { CARDS, useMedia } from './MobileList.jsx';
import { MOBILE } from './bdCards.jsx';
import { cbTasks, STATUSES as TK_STATUSES, OPEN_ST as TK_OPEN } from './cbTasksData.js';
import CreateTask from './CreateTask.jsx';
import CreateContact from './CreateContact.jsx';
import { BdAccountForm, BdContactForm, BdLeadForm, BdDealForm, BdVisitForm, BdCheckoutForm, BdTaskForm } from './bdForms.jsx';
import { contacts as cbContacts, leadsOf } from './contacts.js';

export const BD_NAV = [
  { id: 'accounts', label: 'Accounts', icon: 'building' },
  { id: 'leads', label: 'Leads', icon: 'users' },
  { id: 'deals', label: 'Deals', icon: 'deal' },
  { id: 'contacts', label: 'Contacts', icon: 'contact' },
  { id: 'visits', label: 'Activity', icon: 'pin' },
  { id: 'tasks', label: 'Tasks', icon: 'task' },
  { id: 'referral', label: 'Referral Leads', icon: 'userplus' }
];
export const BD_LABEL = BD_NAV.reduce((m, n) => { m[n.id] = n.label; return m; }, {});

// ---------- small cell helpers ----------
const ini = (n) => n.replace(/^Dr\.? /, '').split(' ').map((p) => p[0]).filter((c, i, a) => i === 0 || i === a.length - 1).join('');
const Person = ({ name }) => (name
  ? <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span className="av">{ini(name)}</span>{name}</div>
  : <span className="mut">{'Unassigned'}</span>);
const Pill = ({ v, map }) => (v ? <span className={`pill ${map[v] || 'p-inv'}`}>{v}</span> : <span className="mut">{'—'}</span>);
const Head = ({ id, name, meta, onOpen }) => (
  <>
    <button className="lid" onClick={onOpen}>{'#' + id}</button>
    <button className="lnk" onClick={onOpen}>{name}</button>
    {meta ? <span className="meta">{meta}</span> : null}
  </>
);
const Tags = ({ items }) => (items.length
  ? <span className="tags" style={{ marginTop: 0 }}>{items.map((t) => <span key={t} className="tag tg-ln">{t}</span>)}</span>
  : <span className="mut">{'—'}</span>);
const PRIO = { Mandatory: '#164E63', High: '#0E7490', Medium: '#7CC9DC', Low: '#D1D5DB', Normal: '#D1D5DB' };
const Prio = ({ v }) => !v ? '—' : <span className="pd" style={{ '--c': PRIO[v] }}>{v}</span>;
const km = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' km';
const or = (v) => v || '—';

export const ACC_ST = { 'Prospect': 'p-new', 'Empanelling': 'p-fu', 'Active Contracted': 'p-con', 'Inactive': 'p-inv' };
export const LEAD_ST = { 'New': 'p-new', 'Contacted': 'p-fu', 'Qualified': 'p-pur', 'Converted': 'p-con', 'Disqualified': 'p-den' };
export const TASK_ST = { 'Pending': 'p-fu', 'In Progress': 'p-new', 'Done': 'p-con', 'Cancelled': 'p-inv' };
export const OUT_ST = { 'Positive': 'p-con', 'Neutral': 'p-inv', 'Negative': 'p-den' };
const TK_ST = { 'Open': 'p-new', 'In Progress': 'p-fu', 'On Hold': 'p-pur', 'Completed': 'p-con', 'Cancelled': 'p-inv' };
const tkOverdue = (r) => TK_OPEN.includes(r.status) && r.due < TODAY;
export const REF_ST = { 'New': 'p-new', 'Valid': 'p-pur', 'Follow Up': 'p-fu', 'Converted': 'p-con', 'Denied': 'p-den', 'Invalid': 'p-inv' };

// ---------- module configs ----------
// col: { label, cell(r, ctx), sort?: key, sticky?: 'r' }
export const MODULES = {
  accounts: {
    title: 'Accounts', noun: 'Accounts', data: accounts, open: 'openRec', create: 'Create Account', CreateForm: BdAccountForm, save: (m) => m, statusKey: 'status', tabs: ['Prospect', 'Empanelling', 'Active Contracted', 'Inactive'],
    search: 'Search by account name, region, area', searchOf: (r) => [r.name, r.region, r.area].join(' '), idPh: 'Search by account ID',
    dateKey: 'created', dateLabel: 'Created date', dateDir: 'past', sort: { key: 'updated', dir: -1 },
    filters: [['type', 'Type'], ['category', 'Category'], ['status', 'Status'], ['assignee', 'Assignee'], ['region', 'Region'], ['area', 'Sales area']],
    cols: [
      { label: 'Account', cell: (r, c) => <Head id={r.id} name={r.name} onOpen={c.open} />, sort: 'name' },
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
    csv: [['Account ID', (r) => r.id], ['Account', (r) => r.name], ['Type', (r) => r.type], ['Category', (r) => r.category], ['Status', (r) => r.status], ['Assignee', (r) => r.assignee], ['Region', (r) => r.region], ['Sales area', (r) => r.area], ['Created', (r) => fmtDT(r.created)], ['Last updated', (r) => fmtDT(r.updated)], ['Open deals', (r) => r.openDeals]]
  },
  leads: {
    title: 'Leads', noun: 'Leads', data: b2bLeads, create: 'Create Lead', CreateForm: BdLeadForm, save: (m) => m, statusKey: 'status', tabs: ['New', 'Contacted', 'Qualified', 'Converted', 'Disqualified'],
    search: 'Search by lead name, email, contact', searchOf: (r) => [r.leadName, r.email, r.contact, r.account].join(' '), idPh: 'Search by lead ID',
    dateKey: 'created', dateLabel: 'Created date', dateDir: 'past', sort: { key: 'created', dir: -1 },
    filters: [['source', 'Source'], ['channel', 'Lead channel'], ['interest', 'Interest area'], ['assignee', 'Assignee'], ['account', 'Account']],
    cols: [
      { label: 'Lead', cell: (r, c) => <Head id={r.id} name={r.leadName} meta={r.email} onOpen={c.open} /> },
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
    csv: [['Lead ID', (r) => r.id], ['Lead', (r) => r.leadName], ['Email', (r) => r.email], ['Contact', (r) => r.contact], ['Phone', (r) => r.phone], ['Account', (r) => r.account], ['Source', (r) => r.source], ['Channel', (r) => r.channel], ['Interest', (r) => r.interest], ['Assignee', (r) => r.assignee], ['Created', (r) => fmtDT(r.created)], ['Due', (r) => fmtDT(r.due)], ['Status', (r) => r.status]]
  },
  deals: {
    title: 'Deals', noun: 'Deals', data: deals, create: 'Create Deal', CreateForm: BdDealForm, save: (m) => m, statusKey: 'stage', tabs: STAGES, open: 'openRec',
    search: 'Search by deal name, account', searchOf: (r) => [r.name, r.account].join(' '), idPh: 'Search by deal ID',
    dateKey: 'close', dateLabel: 'Expected close', dateDir: 'future', sort: { key: 'created', dir: -1 },
    filters: [['stage', 'Deal stage'], ['sub', 'Deal sub-status'], ['type', 'Deal type'], ['unit', 'Operating unit'], ['currency', 'Currency'], ['assignee', 'Assignee'], ['lines', 'Service line'], ['account', 'Account']],
    cols: [
      { label: 'Deal', cell: (r, c) => <Head id={r.id} name={r.name} onOpen={c.open} /> },
      { label: 'Stage', cell: (r) => <Pill v={r.stage} map={STAGE_ST} />, sort: 'stage' },
      { label: 'Sub-status', cell: (r) => <Pill v={r.sub} map={SUB_ST} />, sort: 'sub' },
      { label: 'Account', cell: (r) => <b className="wrap" style={{ fontWeight: 600 }}>{r.account}</b> },
      { label: 'Deal type', cell: (r) => r.type },
      { label: 'Operating unit', cell: (r) => r.unit },
      { label: 'Value', cell: (r) => <span className="num">{r.value == null ? '—' : r.currency + ' ' + r.value.toLocaleString('en-US')}</span>, sort: 'valueUsd' },
      { label: 'Expected close', cell: (r) => fmtD(r.close), sort: 'close' },
      { label: 'Assignee', cell: (r) => <Person name={r.assignee} /> },
      { label: 'Win prob.', cell: (r) => r.prob == null ? '—' : <span className="pb2"><span className="pbt"><i style={{ width: r.prob + '%' }} /></span>{r.prob + '%'}</span>, sort: 'prob' },
      { label: 'Service lines', cell: (r) => <Tags items={r.lines} /> },
      { label: 'Created at', cell: (r) => fmtDT(r.created), sort: 'created' }
    ],
    csv: [['Deal ID', (r) => r.id], ['Deal', (r) => r.name], ['Account', (r) => r.account], ['Stage', (r) => r.stage], ['Sub-status', (r) => r.sub], ['Type', (r) => r.type], ['Operating unit', (r) => r.unit], ['Currency', (r) => r.currency], ['Value', (r) => r.value], ['Expected close', (r) => fmtD(r.close)], ['Assignee', (r) => r.assignee], ['Win probability %', (r) => r.prob], ['Service lines', (r) => r.lines.join('; ')], ['Created', (r) => fmtDT(r.created)]]
  },
  contacts: {
    title: 'Contacts', noun: 'Contacts', data: contacts, create: 'Create Contact', CreateForm: BdContactForm, save: (m) => m, open: 'openRec', noScopes: true,
    search: 'Search by name, email, phone, account, role', searchOf: (r) => [r.name, r.email, r.mobile, r.accounts.join(' '), r.role, r.speciality].join(' '), idPh: 'Search by contact ID',
    dateKey: 'created', dateLabel: 'Created date', dateDir: 'past', sort: { key: 'created', dir: -1 },
    filters: [['role', 'Role'], ['accounts', 'Account'], ['speciality', 'Speciality'], ['channel', 'Preferred channel'], ['gender', 'Gender'], ['authority', 'Decision authority']],
    cols: [
      { label: 'Contact', cell: (r, c) => <Head id={r.id} name={r.name} onOpen={c.open} />, sort: 'name' },
      { label: 'Mobile', cell: (r) => r.mobile },
      { label: 'Email', cell: (r) => or(r.email) },
      { label: 'Role', cell: (r) => or(r.role) },
      { label: 'Account', cell: (r) => <>{r.account}<span className="meta">{r.accountArea}</span>{r.accounts.length > 1 ? <span className="meta" title={r.accounts.slice(1).join(', ')}>{'+' + (r.accounts.length - 1) + ' more'}</span> : null}</> },
      { label: 'Speciality', cell: (r) => or(r.speciality) },
      { label: 'Preferred channel', cell: (r) => r.channel },
      { label: 'Gender', cell: (r) => or(r.gender) },
      { label: 'Decision authority', cell: (r) => or(r.authority) }
    ],
    csv: [['Contact ID', (r) => r.id], ['Name', (r) => r.name], ['Mobile', (r) => r.mobile], ['Email', (r) => r.email], ['Role', (r) => r.role], ['Account', (r) => r.accounts.join('; ')], ['Speciality', (r) => r.speciality], ['Preferred channel', (r) => r.channel], ['Gender', (r) => r.gender], ['Decision authority', (r) => r.authority]]
  },
  visits: {
    title: 'Activity', noun: 'Activities', data: visits, create: 'Create Activity', CreateForm: BdVisitForm, save: (m) => m, statusKey: 'outcomeTab', tabs: ['Checked in', 'Positive', 'Neutral', 'Negative'],
    search: 'Search by type, account, contact', searchOf: (r) => [r.account, r.contact, r.assignee, r.type].join(' '), idPh: 'Search by activity ID',
    dateKey: 'checkIn', dateLabel: 'Check-in date', dateDir: 'past', sort: { key: 'checkIn', dir: -1 },
    filters: [['type', 'Activity type'], ['outcome', 'Outcome'], ['assignee', 'Assignee'], ['account', 'Account']],
    cols: [
      { label: 'Activity', cell: (r, c) => <><Head id={r.id} name={r.account} onOpen={c.open} /><span className="tags"><span className="tag tg-ln">{r.type}</span></span></>, sort: 'type' },
      { label: 'Contact met', cell: (r) => r.contact },
      { label: 'Assignee', cell: (r) => <Person name={r.assignee} /> },
      { label: 'Check-in', cell: (r) => fmtDT(r.checkIn), sort: 'checkIn' },
      { label: 'Check-out', cell: (r, c) => (r.checkOut ? fmtDT(r.checkOut) : <button className="btn-red" onClick={() => c.checkOut(r)}>{'Check out'}</button>) },
      { label: 'Check-in distance', cell: (r) => (r.distance == null ? <span className="mut">{GEO_TYPES.includes(r.type) ? 'Geofencing off' : '—'}</span> : r.distance > 5 ? <span className="geo" title="More than 5 km from the account location">{km(r.distance)}</span> : km(r.distance)), sort: 'distance' },
      { label: 'Conversion prob.', cell: (r) => (r.conversion == null ? '—' : <span className="pb2"><span className="pbt"><i style={{ width: r.conversion + '%' }} /></span>{r.conversion + '%'}</span>), sort: 'conversion' },
      { label: 'Outcome', cell: (r) => <Pill v={r.outcome} map={OUT_ST} /> }
    ],
    csv: [['Activity ID', (r) => r.id], ['Activity type', (r) => r.type], ['Account', (r) => r.account], ['Contact met', (r) => r.contact], ['Assignee', (r) => r.assignee], ['Check-in', (r) => fmtDT(r.checkIn)], ['Check-out', (r) => (r.checkOut ? fmtDT(r.checkOut) : '')], ['Outcome', (r) => r.outcome], ['Probability of conversion %', (r) => r.conversion], ['Remarks', (r) => r.remarks], ['Next action', (r) => r.nextAction], ['Geofencing', (r) => (GEO_TYPES.includes(r.type) ? (r.geofence ? 'On' : 'Off') : 'Not applicable')], ['Distance (km)', (r) => (r.distance == null ? '' : r.distance.toFixed(1))]]
  },
  tasks: {
    title: 'Tasks', noun: 'Tasks', data: tasks, create: 'Create Task', CreateForm: BdTaskForm, save: (m) => m, statusKey: 'status', tabs: ['Pending', 'In Progress', 'Done', 'Cancelled'],
    search: 'Search by task name, account', searchOf: (r) => [r.name, r.account, r.contact].join(' '), idPh: 'Search by task ID',
    dateKey: 'due', dateLabel: 'Due date', dateDir: 'future', sort: { key: 'created', dir: -1 },
    filters: [['type', 'Task type'], ['priority', 'Priority'], ['assignee', 'Assignee'], ['account', 'Account']],
    cols: [
      { label: 'Task', cell: (r, c) => <Head id={r.id} name={r.name} onOpen={c.open} /> },
      { label: 'Status', cell: (r) => <Pill v={r.status} map={TASK_ST} />, sort: 'status' },
      { label: 'Account', cell: (r) => r.account },
      { label: 'Contact', cell: (r) => r.contact },
      { label: 'Assignee', cell: (r) => <Person name={r.assignee} /> },
      { label: 'Task type', cell: (r) => r.type },
      { label: 'Priority', cell: (r) => <Prio v={r.priority} />, sort: 'prioN' },
      { label: 'Due date', cell: (r) => (r.due && r.due < TODAY && (r.status === 'Pending' || r.status === 'In Progress') ? <span className="geo">{fmtDT(r.due) + ' · overdue'}</span> : fmtDT(r.due)), sort: 'due' }
    ],
    csv: [['Task ID', (r) => r.id], ['Task', (r) => r.name], ['Status', (r) => r.status], ['Account', (r) => r.account], ['Contact', (r) => r.contact], ['Assignee', (r) => r.assignee], ['Type', (r) => r.type], ['Priority', (r) => r.priority], ['Due', (r) => fmtDT(r.due)]]
  },
  cbContacts: {
    title: 'Contacts', noun: 'Contacts', data: cbContacts, create: 'Create Contact', CreateForm: CreateContact, save: (c) => 'Contact created for ' + c.name, noScopes: true,
    search: 'Search by name, phone, email, MRN', searchOf: (r) => [r.name, r.phone, r.digits, r.email, r.mrn, r.eid].join(' '),
    dateKey: 'created', dateLabel: 'Created date', dateDir: 'past', sort: { key: 'created', dir: -1 },
    filters: [['nationality', 'Nationality'], ['emirate', 'Emirate'], ['city', 'City'], ['gender', 'Gender']],
    cols: [
      { label: 'Contact name', cell: (r, c) => <button className="lnk" onClick={c.open}>{r.name}</button>, sort: 'name' },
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
    csv: [['Name', (r) => r.name], ['Phone', (r) => r.phone], ['MRN', (r) => r.mrn], ['Emirates ID', (r) => r.eid], ['Email', (r) => r.email], ['Gender', (r) => r.gender], ['DOB', (r) => r.dob], ['Nationality', (r) => r.nationality], ['City', (r) => r.city], ['Emirate', (r) => r.emirate], ['Created on', (r) => fmtD(r.created)]]
  },
  cbTasks: {
    title: 'Tasks', noun: 'Records', data: cbTasks, create: 'Create Task', CreateForm: CreateTask, save: (t) => saveTask(t), statusKey: 'status', tabs: TK_STATUSES, scopeSelect: true,
    search: 'Search by task type, lead name or ID', searchOf: (r) => [r.type, r.desc, r.leadName, r.leadId].join(' '), idPh: 'Search by task ID',
    dateKey: 'due', dateLabel: 'Due date', dateDir: 'future', sort: { key: 'created', dir: -1 },
    chips: [
      ['Overdue', 'edd', tkOverdue],
      ['Mandatory', 'lock', (r) => r.priority === 'Mandatory' && TK_OPEN.includes(r.status)],
      ['Assigned to me', 'task', (r) => r.assignee === ME && TK_OPEN.includes(r.status)]
    ],
    filters: [['type', 'Task type'], ['source', 'Source'], ['role', 'Assigned role'], ['assignee', 'Assignee'], ['priority', 'Priority']],
    cols: [
      { label: 'Task', cell: (r, c) => <Head id={r.id} name={r.type} meta={r.desc} onOpen={c.open} />, sort: 'type' },
      { label: 'Related to', cell: (r, c) => <><button className="lnk" onClick={() => c.toast(r.leadName + ' (' + r.leadId + ')')}>{r.leadName}</button><span className="meta">{r.leadId + ' · ' + r.leadCreated}</span></>, sort: 'leadName' },
      { label: 'Source', cell: (r) => r.source, sort: 'source' },
      { label: 'Assignee', cell: (r) => <Person name={r.assignee} /> },
      { label: 'Priority', cell: (r) => <Prio v={r.priority} />, sort: 'prioN' },
      { label: 'Created on', cell: (r) => fmtDT(r.created), sort: 'created' },
      { label: 'Due by', cell: (r) => (tkOverdue(r) ? <span className="geo">{fmtDT(r.due) + ' · overdue'}</span> : fmtDT(r.due)), sort: 'due' },
      { label: 'Status', cell: (r) => <Pill v={r.status} map={TK_ST} />, sticky: 'r' }
    ],
    csv: [['Task ID', (r) => r.id], ['Task type', (r) => r.type], ['Description', (r) => r.desc], ['Lead', (r) => r.leadName], ['Lead ID', (r) => r.leadId], ['Lead created', (r) => r.leadCreated], ['Source', (r) => r.source], ['Assignee', (r) => r.assignee], ['Priority', (r) => r.priority], ['Created on', (r) => fmtDT(r.created)], ['Due by', (r) => fmtDT(r.due)], ['Status', (r) => r.status]]
  },
  referral: {
    title: 'Referral Leads', noun: 'Referral Leads', data: referralLeads, statusKey: 'status', tabs: ['New', 'Valid', 'Follow Up', 'Converted', 'Denied', 'Invalid'],
    search: 'Search by name, phone, MRN', searchOf: (r) => [r.name, r.phone, r.mrn].join(' '), idPh: 'Search by lead ID',
    dateKey: 'created', dateLabel: 'Created date', dateDir: 'past', sort: { key: 'created', dir: -1 },
    filters: [['hospital', 'Hospital'], ['source', 'Source'], ['opps', 'Opportunity'], ['assignee', 'Assignee'], ['priority', 'Priority']],
    cols: [
      { label: 'Expectant mother', cell: (r, c) => <><Head id={r.id} name={r.name} meta={r.phone + ' · ' + r.weeks + ' wks'} onOpen={c.open} />{r.mrn ? <span className="meta">{r.mrn}</span> : null}</> },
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
    csv: [['Lead ID', (r) => r.id], ['Name', (r) => r.name], ['Phone', (r) => r.phone], ['MRN', (r) => r.mrn], ['Weeks', (r) => r.weeks], ['Hospital', (r) => r.hospital], ['Source', (r) => r.source], ['Sub source', (r) => r.subSource], ['Campaign', (r) => r.campaign], ['Event', (r) => r.event], ['Opportunities', (r) => r.opps.join('; ')], ['Assignee', (r) => r.assignee], ['Created', (r) => fmtDT(r.created)], ['Due', (r) => fmtDT(r.due)], ['Priority', (r) => r.priority], ['Status', (r) => r.status]]
  }
};
visits.forEach((v) => { v.outcomeTab = v.checkOut ? v.outcome : 'Checked in'; });
tasks.concat(referralLeads, cbTasks).forEach((t) => { t.prioN = { Mandatory: 4, High: 3, Medium: 2, Low: 1, Normal: 1 }[t.priority]; });

// ---------- helpers ----------
const DAY = 86400000;
const RANGES = {
  past: [['all', 'Any time'], ['today', 'Today'], ['p7', 'Last 7 days'], ['p30', 'Last 30 days'], ['p90', 'Last 90 days']],
  future: [['all', 'Any time'], ['overdue', 'Before today'], ['f7', 'Next 7 days'], ['f30', 'Next 30 days'], ['f90', 'Next 90 days']]
};
export function inRange(d, r) {
  if (r === 'all') return true;
  if (!d) return false;
  const start = new Date(TODAY); start.setHours(0, 0, 0, 0);
  const t = d.getTime(), s = start.getTime();
  if (r === 'today') return t >= s && t < s + DAY;
  if (r === 'overdue') return t < s;
  const n = +r.slice(1);
  return r[0] === 'p' ? t >= s - n * DAY && t < s + DAY : t >= s && t < s + (n + 1) * DAY;
}
function paginate(rows, page, size, set) {
  const total = rows.length, pages = Math.max(1, Math.ceil(total / size)), p = Math.min(Math.max(1, page), pages), nums = [];
  for (let i = 1; i <= pages; i++) { if (i === 1 || i === pages || Math.abs(i - p) <= 1) nums.push(i); else if (nums[nums.length - 1] !== '…') nums.push('…'); }
  return { rows: rows.slice((p - 1) * size, p * size), pager: { total, page: p, pages, size, from: total ? (p - 1) * size + 1 : 0, to: Math.min(p * size, total), nums, go: (n) => set({ page: n, size }), setSize: (n) => set({ page: 1, size: n }) } };
}
const csvBlob = (cols, rows) => {
  const esc = (v) => { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const csv = [cols.map((c) => esc(c[0])).join(',')].concat(rows.map((r) => cols.map((c) => esc(c[1](r))).join(','))).join('\n');
  return new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
};
const csvName = (cfg) => cfg.title.toLowerCase().replace(/ /g, '-') + '-report';
function saveBlob(name, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name + '-' + TODAY.toISOString().slice(0, 10) + '.csv';
  document.body.appendChild(a); a.click(); a.remove();
}
// Phones open their share sheet (mail, WhatsApp, files). Browsers that can't share files download the report instead.
function shareCsv(cfg, rows, toast) {
  const blob = csvBlob(cfg.csv, rows), file = new File([blob], csvName(cfg) + '.csv', { type: 'text/csv' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: cfg.title + ' report' }).catch((e) => { if (e.name !== 'AbortError') saveBlob(csvName(cfg), blob); });
  else { saveBlob(csvName(cfg), blob); toast('Report downloaded'); }
}
const uniqOf = (rows, k) => Array.from(new Set([].concat(...rows.map((r) => r[k])).filter(Boolean))).sort();

export function DateRange({ label, dir, value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, setOpen);
  const opts = RANGES[dir], cur = opts.find((o) => o[0] === value);
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" className={`tb ${value !== 'all' ? 'on' : ''}`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="calendar" size={14} />
        {value === 'all' ? label : label + ': ' + cur[1]}
      </button>
      {open ? (
        <ul role="listbox" className="menu" style={{ right: 'auto', minWidth: '180px' }}>
          {opts.map((o) => (
            <li key={o[0]} role="option" aria-selected={o[0] === value} className={`mi ${o[0] === value ? 'on' : ''}`} onMouseDown={(e) => { e.preventDefault(); onChange(o[0]); setOpen(false); }}>
              <span style={{ flex: 1 }}>{o[1]}</span>
              {o[0] === value ? <Icon name="check" size={14} /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

// Adds a task to the top of the list and returns the toast text.
export function saveTask(t) {
  const id = 'TK-26-' + String(cbTasks.reduce((m, r) => Math.max(m, +r.id.slice(-4)), 0) + 1).padStart(4, '0');
  cbTasks.unshift(Object.assign({ id, source: 'Manual', trigger: 'Created by ' + ME, created: new Date(TODAY), status: 'Open' }, t, { due: new Date(t.due + 'T18:00'), prioN: { Mandatory: 4, High: 3, Normal: 1 }[t.priority] }));
  return 'Task ' + id + ' created and assigned to ' + t.assignee;
}
const fmtDob = (iso) => (iso ? new Date(iso + 'T00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');

// ---------- list page ----------
// action: replaces the standard create button. A config without `create` has no button.
// startForm: open the create form straight away. embed: only the toolbar and table, for a tab of a details page.
// mobile: key in MOBILE (bdCards.jsx) of the list used on phones and tablets. Without it, table rows become cards by CSS.
export function ListPage({ cfg, toast, actions, action, startForm, embed, mobile, profile }) {
  const small = useMedia(CARDS), m = small && mobile ? MOBILE[mobile] : null;
  const [field, setField] = useState(0); // which field the mobile search looks in
  const [scope, setScope0] = useState('all');
  const [tab, setTab0] = useState('All');
  const [q, setQ0] = useState('');
  const [qid, setQid0] = useState('');
  const [range, setRange0] = useState('all');
  const [f, setF0] = useState({});
  const [sort, setSort] = useState(cfg.sort);
  const [pg, setPg] = useState({ page: 1, size: 10 });
  const [chip, setChip0] = useState({});
  const [form, setForm] = useState(!!startForm);
  const data = cfg.data;
  const first = (set) => (v) => { set(v); setPg((p) => ({ page: 1, size: p.size })); };
  const [setScope, setTab, setQ, setQid, setRange, setF, setChip] = [setScope0, setTab0, setQ0, setQid0, setRange0, setF0, setChip0].map(first);

  const passF = (r) => Object.keys(f).every((k) => { const v = f[k] || []; if (!v.length) return true; const x = r[k]; return Array.isArray(x) ? x.some((y) => v.includes(y)) : v.includes(x); });
  const base = data.filter((r) => (!q || (m && m.search ? String(m.search[field][1](r) || '') : r.id + ' ' + cfg.searchOf(r)).toLowerCase().includes(q.trim().toLowerCase()))
    && (!qid || r.id.toLowerCase().includes(qid.trim().toLowerCase().replace('#', '')))
    && inRange(r[cfg.dateKey], range) && passF(r));
  const chips = cfg.chips || [];
  const passC = (r) => chips.every(([l, , fn]) => !chip[l] || fn(r));
  const inScope = (s) => (r) => s === 'all' || (s === 'my' ? r.assignee === ME : TEAM.includes(r.assignee));
  const scopedAll = base.filter(inScope(scope));
  const scoped = scopedAll.filter(passC);
  const tabs = cfg.statusKey ? ['All'].concat(cfg.tabs).map((t) => ({ t, n: t === 'All' ? scoped.length : scoped.filter((r) => r[cfg.statusKey] === t).length })) : null;
  let rows = scoped.filter((r) => !cfg.statusKey || tab === 'All' || r[cfg.statusKey] === tab);
  if (sort) rows = rows.slice().sort((a, b) => { const x = a[sort.key], y = b[sort.key]; if (x == null || x === '') return 1; if (y == null || y === '') return -1; return (x > y ? 1 : x < y ? -1 : 0) * sort.dir; });
  const sorts = cfg.cols.filter((c) => c.sort); // cards have no headings to click, so small screens get a Sort menu
  const { rows: pageRows, pager } = paginate(rows, pg.page, pg.size, setPg);
  const fields = cfg.filters.map(([key, label]) => ({ key, label, options: uniqOf(data, key) }));
  const anyFilter = q || qid || range !== 'all' || Object.keys(f).some((k) => (f[k] || []).length) || Object.keys(chip).some((k) => chip[k]);
  const clear = () => { setQ0(''); setQid0(''); setRange0('all'); setF0({}); setChip0({}); setPg((p) => ({ page: 1, size: p.size })); };
  const ctx = (r) => ({ ...actions, toast, open: () => (cfg.open ? actions[cfg.open](r) : toast((r.name || (r.leadId ? r.type : r.leadName) || r.account) + ': detail page is next in the design queue')) });
  const onSort = (k) => setSort(sort && sort.key === k ? { key: k, dir: -sort.dir } : { key: k, dir: -1 });
  const onCreate = (t) => {
    const msg = cfg.save(t);
    setForm(false); clear(); setTab0('All'); setScope0('all'); setSort(null); // newest first: save() puts the row at the top
    toast(msg);
  };
  const scopes = [['my', 'My ' + cfg.noun], ['team', 'Team ' + cfg.noun], ['all', 'All ' + cfg.noun]];

  const createForm = form && cfg.CreateForm ? <cfg.CreateForm me={ME} onClose={() => setForm(false)} onCreate={onCreate} /> : null;
  if (m) {
    const p = { cfg, m, embed, rows, ctx, profile, scopes, scope, setScope, tab, setTab, q, setQ, field, setField: (i) => { setField(i); setQ(''); }, range, setRange, ranges: RANGES[cfg.dateDir], f, setF, fields, sort, setSort, sorts,
      anyFilter, clearAll: () => { clear(); setTab0('All'); setScope0('all'); setSort(cfg.sort); }, sendReport: () => shareCsv(cfg, rows, toast), create: () => setForm(true) };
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
            {action || !cfg.create ? action : <button className="btn" onClick={() => (cfg.CreateForm ? setForm(true) : toast(cfg.create + ' form is next in the design queue'))}><Icon name="plus" size={14} width={2.4} />{cfg.create}</button>}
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
          {embed ? null : <button type="button" className="tb" onClick={() => saveBlob(csvName(cfg), csvBlob(cfg.csv, rows))}><Icon name="download" size={14} />{'Download report'}</button>}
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

// ---------- workspace ----------
export const CB_TASKS = 'cbTasks';
export const CB_CONTACTS = 'cbContacts';
// create: { m, n }, set by the New Lead / Deal / Activity buttons in the header to open that module's form.
// recId: the account, deal or contact whose page is open. openRec(id, module, fromTab) opens another; backRec returns.
// recTab: tab to show after returning. The list stays mounted behind it, so its filters and page are kept.
export default function BDWorkspace({ module, onCreateLead, create, recId, recTab, openRec, backRec, profile }) {
  const [msg, setMsg] = useState('');
  const [taskFor, setTaskFor] = useState(null); // contact a task is being created for
  const [outFor, setOutFor] = useState(null); // activity being checked out
  const [visitFor, setVisitFor] = useState(null); // account an activity is being created for
  useEffect(() => { if (!msg) return undefined; const t = setTimeout(() => setMsg(''), 2600); return () => clearTimeout(t); }, [msg]);
  const actions = { createLead: onCreateLead, createTask: setTaskFor, createVisit: setVisitFor, checkOut: setOutFor, openRec: (r) => openRec(r.id) };
  const deal = module === 'deals' && recId ? deals.find((x) => x.id === recId) : null;
  const contact = module === 'contacts' && recId ? contacts.find((x) => x.id === recId) : null;
  const account = module === 'accounts' && recId ? accounts.find((x) => x.id === recId) : null;
  const now = create && create.m === module ? create.n : 0;
  return (
    <>
      <div style={{ display: deal || contact || account ? 'none' : 'contents' }}><ListPage key={module + now} cfg={MODULES[module]} toast={setMsg} actions={actions} startForm={now > 0} mobile={module} profile={profile} /></div>
      {deal ? <DealDetail key={deal.id} deal={deal} back={backRec} openRec={openRec} /> : null}
      {contact ? <ContactDetail key={contact.id} contact={contact} back={backRec} toast={setMsg} openRec={openRec} startTab={recTab} /> : null}
      {account ? <AccountDetail key={account.id} account={account} back={backRec} toast={setMsg} actions={actions} openRec={openRec} startTab={recTab} /> : null}
      {outFor ? <BdCheckoutForm visit={outFor} onClose={() => setOutFor(null)} onCreate={(m) => { setMsg(m); setOutFor(null); }} /> : null}
      {visitFor ? <BdVisitForm preset={{ account: visitFor.name }} onClose={() => setVisitFor(null)} onCreate={(m) => { setMsg(m); setVisitFor(null); }} /> : null}
      {taskFor ? <CreateTask me={ME} leadId={leadsOf(taskFor)[0].lid} onClose={() => setTaskFor(null)} onCreate={(t) => { setMsg(saveTask(t)); setTaskFor(null); }} /> : null}
      {msg ? <div className="toast" role="status">{msg}</div> : null}
    </>
  );
}
