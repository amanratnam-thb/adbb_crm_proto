// The Business Development Tasks list: title, tabs, columns, filters, report columns (csv), and what the cards show on phones and tablets. See ListPage.jsx.
import React from 'react';
import { Head, Pill, Person, Prio, dot, join, due } from '../../../components/cells.jsx';
import { tasks, TASK_ST, TODAY, fmtDT } from '../../../data/bdData.js';
import BdTaskForm from './TaskForm.jsx';

export const tasksList = {
  title: 'Tasks', noun: 'Tasks', data: tasks, create: 'Create Task', CreateForm: BdTaskForm, statusKey: 'status', tabs: ['Pending', 'In Progress', 'Done', 'Cancelled'],
  search: 'Search by task name, account', searchOf: (r) => [r.name, r.account, r.contact].join(' '), idPh: 'Search by task ID',
  dateKey: 'due', dateLabel: 'Due date', dateDir: 'future', sort: { key: 'created', dir: -1 },
  filters: [['type', 'Task type'], ['priority', 'Priority'], ['assignee', 'Assignee'], ['account', 'Account']],
  cols: [
    { label: 'Task', cell: (r, c) => <Head id={r.id} name={r.name} c={c} /> },
    { label: 'Status', cell: (r) => <Pill v={r.status} map={TASK_ST} />, sort: 'status' },
    { label: 'Account', cell: (r) => r.account },
    { label: 'Contact', cell: (r) => r.contact },
    { label: 'Assignee', cell: (r) => <Person name={r.assignee} /> },
    { label: 'Task type', cell: (r) => r.type },
    { label: 'Priority', cell: (r) => <Prio v={r.priority} />, sort: 'prioN' },
    { label: 'Due date', cell: (r) => (r.due && r.due < TODAY && (r.status === 'Pending' || r.status === 'In Progress') ? <span className="geo">{fmtDT(r.due) + ' · overdue'}</span> : fmtDT(r.due)), sort: 'due' }
  ],
  csv: [['Task ID', (r) => r.id], ['Task', (r) => r.name], ['Status', (r) => r.status], ['Account', (r) => r.account], ['Contact', (r) => r.contact], ['Assignee', (r) => r.assignee], ['Type', (r) => r.type], ['Priority', (r) => r.priority], ['Due', (r) => fmtDT(r.due)]],
  mobile: {
    dateInHeader: true, search: [['Task name', (r) => r.name], ['Account name', (r) => r.account], ['Task ID', (r) => r.id, 'e.g. B2BT-00101']],
    card: (r, c) => ({ title: c.embed ? r.name : r.account, id: r.id, dot: dot(r.priority), tags: [[r.status, TASK_ST[r.status]]], lines: [join('Type: ' + r.type, r.contact !== '—' ? r.contact : null), c.embed ? null : 'Title: ' + r.name], foot: due(r.due, r.status === 'Pending' || r.status === 'In Progress') })
  }
};
