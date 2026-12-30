// Cord Blood Operations tasks. Each task is raised by an automation rule (TASK_RULES, from the product
// owner's rule table) or created by hand. Fixed seed so the prototype looks the same on every load.

import { ME } from './bdData.js';
import { enrOf } from './enrollments.js';
import { BASE } from './leads.js';
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const TODAY = new Date(2026, 11, 16, 10, 0);
const at = (base, days) => { const d = new Date(base); d.setDate(d.getDate() + days); d.setHours(int(8, 18), pick([0, 15, 30, 45])); return d; };

export const ROLES = {
  'Team Leader': ['Sara Al Hosani'],
  'Coordinator': ['Maryam Al Blooshi', 'Khalid Al Marri', 'Saif Al Nuaimi'],
  'Lab Coordinator': ['Yousef Al Hammadi'],
  'Medical Director': ['Dr. Layla Al Hashimi'],
  'Finance Administrator': ['Faisal Al Romaithi']
};
export const PRIORITIES = ['Mandatory', 'High', 'Normal'];
export const STATUSES = ['Open', 'In Progress', 'On Hold', 'Completed', 'Cancelled'];
export const OPEN_ST = ['Open', 'In Progress', 'On Hold'];

// The tenth rule, B2B contract renewal, is raised in the Business Development workspace (bdData.js).
// [type, trigger, role, priority, which leads sample tasks use, sample description, due in days]
export const TASK_RULES = [
  ['Certificate approval', 'Sample stored', 'Medical Director', 'Normal', 'Certificate', 'Approve storage certificate', 5],
  ['Refund request', 'Sample rejected or paying client lost', 'Finance Administrator', 'High', 'Refund', 'Review and approve refund request', 3],
  ['Reconsenting required', 'Consent expired or details changed after signing', 'Coordinator', 'High', 'Enrolled', 'Get a new consent form signed by the patient', 2],
  ['Appointment feedback', 'Appointment completed', 'Team Leader', 'Mandatory', 'Lead', 'Feedback call and tag before prospect is created', 1],
  ['Payment link expired', 'Payment link expired unpaid', 'Coordinator', 'High', 'Unpaid', 'Call patient and resend payment link', 1],
  ['Kit dispatch', 'Kit near expiry or public kit due (EDD minus 14 days)', 'Lab Coordinator', 'High', 'Enrolled', 'Dispatch or replace collection kit', 2],
  ['Kit mismatch', 'Kit numbers do not match at collection', 'Team Leader', 'High', 'Enrolled', 'Resolve kit number mismatch', 1],
  ['Collection reconfirmation', 'Collection missed', 'Team Leader', 'High', 'Enrolled', 'Reconfirm missed collection with family', 1],
  ['Finance hand-off', 'Refund approved', 'Finance Administrator', 'Normal', 'Enrolled', 'Hand off refund to finance platform', 3],
  ['Lapsed lead', 'No update on lead for 45 days', 'Coordinator', 'Normal', 'Lead', 'Review lapsed lead', 3]
];
export const MANUAL_TYPES = ['General follow-up', 'Callback', 'Document collection', 'Internal'];
export const TASK_TYPES = TASK_RULES.map((r) => r[0]).concat(MANUAL_TYPES);
// Most sample tasks are of these three types.
const FOCUS = ['Certificate approval', 'Refund request', 'Reconsenting required'];
export const RULE_OF = TASK_RULES.reduce((m, r) => { m[r[0]] = { trigger: r[1], role: r[2], priority: r[3], pool: r[4], desc: r[5], due: r[6] }; return m; }, {});

// Every task is linked to one lead. Read at call time so leads created in the session are included.
const leadRef = (l) => ({ leadId: l.lid, leadName: l.name, leadCreated: l.created.split(',')[0] });
export const leadOptions = () => BASE.map((l) => Object.assign(leadRef(l), { label: [l.name, l.lid, l.created.split(',')[0]].join(' · ') }));

const enrolled = (ok) => BASE.filter((l) => { const e = enrOf(l.id); return e && e.status !== 'Payment pending' && e.status !== 'Consent pending' && ok(e); });
const lost = (e) => e.status === 'Sample rejected' || e.status === 'Refund processed';
const POOL = {
  Enrolled: enrolled(() => true),
  Certificate: enrolled((e) => !lost(e)),
  Refund: enrolled((e) => e.banking === 'Private' && e.status !== 'Sample approved'), // only paying clients
  Unpaid: BASE.filter((l) => (enrOf(l.id) || {}).payment === 'Pending'), Lead: BASE.filter((l) => !enrOf(l.id))
};
export const cbTasks = [];
const turn = {}; // walks through the leads per type, so one lead doesn't collect the same task many times
let n = 512, nf = 0;
for (let i = 0; i < 34; i++) {
  const focus = rnd() < 0.78, manual = rnd() < (focus ? 0.2 : 0.4); // some of them are raised by hand
  const type = focus ? FOCUS[nf++ % 3] : (manual ? pick(MANUAL_TYPES) : pick(TASK_RULES.slice(3))[0]);
  const rule = RULE_OF[type];
  const pool = POOL[rule ? rule.pool : 'Lead'];
  turn[type] = turn[type] === undefined ? int(0, pool.length - 1) : turn[type] + 1;
  const lead = pool[turn[type] % pool.length];
  const status = pick(['Open', 'Open', 'Open', 'In Progress', 'In Progress', 'On Hold', 'Completed', 'Completed', 'Completed', 'Cancelled']);
  let created = OPEN_ST.includes(status) ? at(TODAY, -int(0, 3)) : at(TODAY, -int(7, 40));
  const leadMade = new Date(lead.created.replace(',', ''));
  if (created < leadMade) { created = new Date(leadMade); created.setMinutes(created.getMinutes() + 30); } // never before its lead
  const role = rule ? rule.role : 'Coordinator';
  const prio = rule ? rule.priority : pick(['High', 'Normal', 'Normal']);
  cbTasks.push({
    id: 'TK-26-' + String(n - i * 3).padStart(4, '0'),
    desc: rule ? rule.desc : pick(['Call back to confirm hospital', 'Collect Emirates ID copy', 'Share plan brochure on WhatsApp', 'Update EDD after scan']),
    type, source: manual ? 'Manual' : 'System', trigger: rule && !manual ? rule.trigger : 'Created by ' + pick(ROLES.Coordinator),
    ...leadRef(lead), role, assignee: pick(ROLES[role]),
    priority: prio, created, due: at(created, rule ? rule.due : int(1, 4)), status
  });
}
cbTasks.sort((a, b) => b.created - a.created);
const PRIO_ORDER = { Mandatory: 4, High: 3, Normal: 1 };
cbTasks.forEach((t) => { t.prioN = PRIO_ORDER[t.priority]; }); // for sorting

// Adds a task to the top of the list and returns the toast text.
export function saveTask(t) {
  const id = 'TK-26-' + String(cbTasks.reduce((m, r) => Math.max(m, +r.id.slice(-4)), 0) + 1).padStart(4, '0');
  cbTasks.unshift(Object.assign({ id, source: 'Manual', trigger: 'Created by ' + ME, created: new Date(TODAY), status: 'Open' }, t, { due: new Date(t.due + 'T18:00'), prioN: PRIO_ORDER[t.priority] }));
  return 'Task ' + id + ' created and assigned to ' + t.assignee;
}
