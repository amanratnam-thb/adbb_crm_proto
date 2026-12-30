// The Cord Blood Tasks list: title, tabs, columns, filters, report columns (csv), and what the cards show on phones and tablets. See ListPage.jsx.
import React from 'react';
import { Link } from 'react-router-dom';
import { Head, Person, Prio, Pill, join } from '../../../components/cells.jsx';
import { TODAY, ME, fmtDT } from '../../../data/bdData.js';
import { OPEN_ST, cbTasks, saveTask, STATUSES } from '../../../data/cbTasksData.js';
import CreateTask from './CreateTask.jsx';
import { recordPath } from '../../../routing/paths.js';

const TK_ST = { 'Open': 'p-new', 'In Progress': 'p-fu', 'On Hold': 'p-pur', 'Completed': 'p-con', 'Cancelled': 'p-inv' };
const tkOverdue = (r) => OPEN_ST.includes(r.status) && r.due < TODAY;
const TASK_PRIO = { Mandatory: '#E5484D', High: '#F08C2E', Normal: '#B0B5BD' };

export const cbTasksList = {
  title: 'Tasks', noun: 'Records', data: cbTasks, create: 'Create Task', CreateForm: CreateTask, save: (t) => saveTask(t), statusKey: 'status', tabs: STATUSES, scopeSelect: true,
  search: 'Search by task type, lead name or ID', searchOf: (r) => [r.type, r.desc, r.leadName, r.leadId].join(' '), idPh: 'Search by task ID',
  dateKey: 'due', dateLabel: 'Due date', dateDir: 'future', sort: { key: 'created', dir: -1 },
  chips: [
    ['Overdue', 'edd', tkOverdue],
    ['Mandatory', 'lock', (r) => r.priority === 'Mandatory' && OPEN_ST.includes(r.status)],
    ['Assigned to me', 'task', (r) => r.assignee === ME && OPEN_ST.includes(r.status)]
  ],
  filters: [['type', 'Task type'], ['source', 'Source'], ['role', 'Assigned role'], ['assignee', 'Assignee'], ['priority', 'Priority']],
  cols: [
    { label: 'Task', cell: (r, c) => <Head id={r.id} name={r.type} meta={r.desc} c={c} />, sort: 'type' },
    { label: 'Related to', cell: (r, c) => <><Link className="lnk" to={recordPath('cbo', 'leads', r.leadId)}>{r.leadName}</Link><span className="meta">{r.leadId + ' · ' + r.leadCreated}</span></>, sort: 'leadName' },
    { label: 'Source', cell: (r) => r.source, sort: 'source' },
    { label: 'Assignee', cell: (r) => <Person name={r.assignee} /> },
    { label: 'Priority', cell: (r) => <Prio v={r.priority} />, sort: 'prioN' },
    { label: 'Created on', cell: (r) => fmtDT(r.created), sort: 'created' },
    { label: 'Due by', cell: (r) => (tkOverdue(r) ? <span className="geo">{fmtDT(r.due) + ' · overdue'}</span> : fmtDT(r.due)), sort: 'due' },
    { label: 'Status', cell: (r) => <Pill v={r.status} map={TK_ST} />, sticky: 'r' }
  ],
  csv: [['Task ID', (r) => r.id], ['Task type', (r) => r.type], ['Description', (r) => r.desc], ['Lead', (r) => r.leadName], ['Lead ID', (r) => r.leadId], ['Lead created', (r) => r.leadCreated], ['Source', (r) => r.source], ['Assignee', (r) => r.assignee], ['Priority', (r) => r.priority], ['Created on', (r) => fmtDT(r.created)], ['Due by', (r) => fmtDT(r.due)], ['Status', (r) => r.status]],
  mobile: {
    noun: 'Tasks', dateInHeader: true, search: [['Task type', (r) => r.type], ['Lead name', (r) => r.leadName], ['Lead ID', (r) => r.leadId, 'e.g. LD-26-0398'], ['Task ID', (r) => r.id, 'e.g. TK-26-0500']],
    card: (r) => ({ title: r.type, id: r.id, dot: [r.priority, TASK_PRIO[r.priority]], tags: [[r.status, TK_ST[r.status]]], lines: [join('Lead: ' + r.leadName, r.leadId), r.desc, join(r.assignee, r.source)],
      foot: { text: 'Due by: ' + fmtDT(r.due), red: tkOverdue(r) } })
  }
};
