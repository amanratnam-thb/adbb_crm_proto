// Rules and display values of leads and enrollments. decorate() and decorateEnr() add what the screens show.
import { enrOf, E_STATUS, E_CLS } from '../data/enrollments.js';
import { BYID } from '../data/leads.js';
import { daysTo, fmt, fmtS, stamp, aed, snake } from './format.js';

export const CLS = {'New':'s-new','Follow-up':'s-fu','Converted':'p-con','Denied':'p-inv','Invalid':'p-inv'};
export const PRIO = {'High':'#0E7490','Medium':'#7CC9DC','Low':'#D1D5DB'};
export const OPEN = {'New':1,'Follow-up':1,'Converted':1};
export function isSoon(l) { var d = daysTo(l.edd); return !!(OPEN[l.status] && d !== null && d >= 0 && d < 21); }
// Banking follows the booked plan, since that is what was paid for.
export function isPubPlan(l) { return /^Public/.test(l.plan || ''); }
// The lead ends when the patient agrees to go ahead with the collection. From then on it can be enrolled.
// Services, payment, consent and sample belong to the enrollment.
export function canEnroll(l) { return l.status === 'Converted' || l.subStatus === 'Ready to enroll'; }
export function decorate(l) {
  var days = daysTo(l.edd), enr = enrOf(l.id), ready = canEnroll(l);
  return Object.assign({}, l, {
    cls: CLS[l.status], scoreCls: l.score > 80 ? 'sc-hi' : (l.score >= 50 ? 'sc-mid' : 'sc-lo'), prioColor: PRIO[l.priority] || '#D1D5DB', enrId: enr ? enr.id : '', enrPending: ready && !enr,
    enrHint: enr || ready ? '' : (isClosed(l) ? 'A ' + l.status.toLowerCase() + ' lead can’t be enrolled' : 'Available once the patient agrees to go ahead'),
    subStatusD: l.subStatus || '—', eidD: l.emiratesId || '—',
    soon: isSoon(l), soonLabel: days === 0 ? 'today' : 'in ' + days + 'd',
    eddD: fmt(l.edd), eddS: fmtS(l.edd), hospitalD: l.hospital || '—', bankingD: l.banking || '—', leadTypeD: l.leadType || '—', emailD: l.email || '—',
    ini: initials(l.assignee)
  });
}
export function initials(n) { return n.split(' ').map(function (p) { return p[0]; }).filter(function (c, i, a) { return i === 0 || i === a.length - 1; }).join(''); }
export function decorateEnr(e) {
  var days = daysTo(e.edd), l = BYID[e.leadId], waiting = E_STATUS.indexOf(e.status) < 4, pub = isPubPlan(e), paid = e.payment === 'Done';
  var tags = [];
  if (e.collection === 'Missed') tags.push({ label: 'Missed collection', cls: 'tg-mis' });
  if (e.cert === 'Issued') tags.push({ label: 'Certificate issued', cls: 'tg-cert' });
  return Object.assign({}, e, { dispatches: (e.dispatches || []).map(function (x) { var s = stamp(x.at); return Object.assign({ atD: s.d + ' · ' + s.t }, x); }), cls: E_CLS[e.status], lid: l.lid, leadName: l.name, mrnD: e.mrn || 'MRN pending', planD: e.plan || 'Not booked', settled: pub || paid, amtD: aed(e.amt || 0), tags: tags, ini: initials(e.assignee),
    payLabel: paid ? 'Paid' : (pub ? 'Not required' : (e.plan ? 'Link sent' : 'Not booked')), payCls: paid ? 'p-con' : (!pub && e.plan ? 'p-fu' : 'p-inv'), eddD: fmt(e.edd), dobD: fmt(e.dob), createdD: e.created.split(',')[0],
    soon: waiting && days !== null && days >= 0 && days < 21, soonLabel: days === 0 ? 'today' : 'in ' + days + 'd' });
}
export function dispatchNote(x) { return x.kits.join(', ') + ' handed to ' + x.driver; }
export function enrHistory(e) {
  var c = stamp(e.created), u = stamp(e.upd), l = BYID[e.leadId], out = [];
  if (E_STATUS.indexOf(e.status) > 1) out.push({ d: u.d, t: u.t, fl: 'Enrollment status', fv: e.status, rm: 'No Remarks', by: e.assignee });
  (e.dispatches || []).forEach(function (x) { var s = stamp(x.at); out.push({ d: s.d, t: s.t, ti: 'Kit Dispatched', rm: dispatchNote(x), by: e.assignee }); });
  if (e.payment === 'Done') { var p = stamp(e.bkDate + ', 11:20'); out.push({ d: p.d, t: p.t, ti: 'Payment Received', rm: e.plan + ' · ' + aed(e.amt), by: 'System' }); }
  if (e.plan) { var b = stamp(e.bkDate + ', 10:45'); out.push({ d: b.d, t: b.t, ti: 'Services Booked', rm: e.plan + ' · ' + aed(e.amt), by: e.assignee }); }
  out.push({ d: c.d, t: c.t, ti: 'Enrollment Created', rm: 'From lead ' + l.lid + '. Status: Payment pending', by: e.by || e.assignee });
  return out;
}
export function isClosed(l) { return l.status === 'Denied' || l.status === 'Invalid'; }
export function leadHistory(l) {
  var c = stamp(l.created), u = stamp(l.upd || l.created), out = [];
  if (l.status === 'Follow-up') out.push({ d: u.d, t: u.t, fl: 'Lead status', fv: 'follow_up', rm: 'Sub-status: ' + l.subStatus, by: l.assignee });
  if (l.status === 'Converted') {
    out.push({ d: u.d, t: u.t, ti: 'Lead Converted', rm: 'Patient agreed to go ahead with the collection', by: 'System' });
    out.push({ d: u.d, t: u.t, fl: 'Lead sub-status', fv: snake(l.subStatus), rm: 'No Remarks', by: l.assignee });
  }
  if (l.status === 'Denied' || l.status === 'Invalid') out.push({ d: u.d, t: u.t, fl: 'Lead status', fv: snake(l.status), rm: 'Sub-status: ' + l.subStatus, by: l.assignee });
  out.push({ d: c.d, t: c.t, ti: 'Lead Created', rm: 'Source: ' + l.source, by: 'System' });
  return out;
}
// Transactions of a decorated enrollment. Empty until services are booked. Also used on call details.
export function enrTx(e) {
  var pub = isPubPlan(e), paid = e.payment === 'Done';
  return e.plan ? [{ ref: 'TXN-' + e.id.slice(4), date: e.bkDate || '—', desc: 'Cord blood banking · ' + e.plan, amt: e.amtD, status: paid ? 'Paid' : (pub ? 'No charge' : 'Link sent'), cls: paid ? 'p-con' : (pub ? 'p-inv' : 'p-fu') }] : [];
}
// Placeholder lead score for a newly created lead until the real scoring model is confirmed.
export function newScore(d) { var s = 40, days = d.edd ? daysTo(d.edd) : null; if (days !== null && days >= 0 && days <= 90) s += 20; if (d.email) s += 8; if (d.hospital) s += 10; if (d.banking === 'Private') s += 10; if (d.priority === 'High') s += 8; return Math.min(s, 99); }
