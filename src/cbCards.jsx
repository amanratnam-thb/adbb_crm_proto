// What each Cord Blood list shows on phones and tablets. Same format as bdCards.jsx, drawn by MobileList.jsx.
// Leads and Enrollments keep their state in logic.js, so CbList below hands that over; the other lists use ListPage.
import React from 'react';
import MobileList from './MobileList.jsx';
import { RANGES } from './ranges.js';
import { TODAY, fmtD, fmtDT } from './bdData.js';
import { contactOf, linksOfCall, fmtDur } from './callLogs.js';
import { leadsOf } from './contacts.js';
import { OPEN_ST } from './cbTasksData.js';
import { join, call } from './bdCards.jsx';

const LEAD = { New: 's-new', 'Follow-up': 's-fu', Converted: 'p-con', Denied: 'p-inv', Invalid: 'p-inv' };
const TASK = { 'Open': 'p-new', 'In Progress': 'p-fu', 'On Hold': 'p-pur', 'Completed': 'p-con', 'Cancelled': 'p-inv' };
const PRIO = { High: '#E5484D', Medium: '#1AB4D8', Low: '#B0B5BD' }, TASK_PRIO = { Mandatory: '#E5484D', High: '#F08C2E', Normal: '#B0B5BD' };
const when = (s) => fmtD(new Date(s.replace(',', '')));
const edd = (r) => (r.edd ? <>{'EDD: ' + r.eddD}{r.soon ? <span className="soon">{r.soonLabel}</span> : null}</> : null);
const born = (s) => (s ? 'Born ' + fmtD(new Date(s + 'T00:00')) : '');

export const CB_MOBILE = {
  cbLeads: {
    dateInHeader: true,
    card: (r, c) => ({ title: r.name, id: r.lid, dot: [r.priority, PRIO[r.priority] || PRIO.Low], tags: [[r.status, LEAD[r.status]], [r.subStatus, 'p-inv']],
      lines: [join(call(r.phone, c), <>{'Score: '}<span className={`sc ${r.scoreCls}`}>{r.score}</span></>), join(r.banking, r.hospital), edd(r)], foot: { text: 'Created: ' + when(r.created) },
      action: r.enrPending ? { label: 'Create Enrollment', go: () => c.enroll(r.id) } : null })
  },
  cbEnrollments: {
    dateInHeader: true,
    card: (r, c) => ({ title: r.name, id: r.id, tags: [[r.status, r.cls]].concat(r.tags.map((t) => [t.label, t.label === 'Missed collection' ? 'p-den' : 'p-con'])),
      lines: [join(r.banking, r.planD), r.hospital, edd(r), join(<button type="button" className="mc-p" onClick={r.openLead}>{'Lead ' + r.lid}</button>, r.mrnD)], foot: { text: 'Enrolled: ' + when(r.created) },
      side: r.plan ? <span className={`mt ${r.payCls}`}>{r.payLabel}</span> : null, action: r.plan ? null : { label: 'Book Services', go: () => c.book(r.id) } })
  },
  calls: {
    dateInHeader: true, search: [['Phone', (r) => [r.phone, r.code + r.digits, r.digits].join(' '), 'e.g. 5583'], ['Contact', (r) => (contactOf(r) || {}).name], ['Call ID', (r) => r.id, 'e.g. 1797391748']],
    card: (r, c) => { const who = contactOf(r), x = linksOfCall(r); return { title: who ? who.name : 'Unknown caller', id: r.id, tags: [[r.type, { Missed: 'p-den', Incoming: 'p-con', Outgoing: 'p-new' }[r.type]], [r.status, 'p-inv']],
      lines: [join(call(r.phone, c), 'Duration: ' + fmtDur(r.secs)), join(r.agent || 'No agent', 'Leads: ' + x.leads.length, 'Tasks: ' + x.tasks.length), r.campaign], foot: { text: fmtDT(r.at) } }; }
  },
  cbTasks: {
    noun: 'Tasks', dateInHeader: true, search: [['Task type', (r) => r.type], ['Lead name', (r) => r.leadName], ['Lead ID', (r) => r.leadId, 'e.g. LD-26-0398'], ['Task ID', (r) => r.id, 'e.g. TK-26-0500']],
    card: (r) => ({ title: r.type, id: r.id, dot: [r.priority, TASK_PRIO[r.priority]], tags: [[r.status, TASK[r.status]]], lines: [join('Lead: ' + r.leadName, r.leadId), r.desc, join(r.assignee, r.source)],
      foot: { text: 'Due by: ' + fmtDT(r.due), red: OPEN_ST.includes(r.status) && r.due < TODAY } })
  },
  cbContacts: {
    noReport: true,
    card: (r, c) => ({ title: r.name, tags: [[r.mrn, 'p-inv']], lines: [join(call(r.phone, c), r.city), r.email, join(r.gender, born(r.dob), r.nationality)],
      more: leadsOf(r).length ? { label: 'Add Task', go: () => c.createTask(r) } : null, action: { label: 'Create Lead', go: () => c.createLead(r) } })
  }
};

// Leads and Enrollments. l: the list prepared by mobileList() in logic.js.
export function CbList({ l, profile, notify }) {
  return <MobileList p={{ ...l, m: { ...CB_MOBILE[l.card], search: l.search }, ranges: RANGES.past, profile, scopes: [], scope: 'all', ctx: (r) => ({ toast: notify, open: r.open, enroll: l.enroll, book: l.book }) }} />;
}
