// Enrollment records. An enrollment is its own entity, always linked to one lead (leadId), and starts once
// payment is done (or public banking is chosen). Consent, kit and sample are tracked here, not on the lead.
export const E_STATUS = ['Consent pending', 'Consent Signed', 'Kit Received', 'Sample Collected', 'Sample received at lab', 'Sample approved', 'Sample rejected', 'Refund processed'];
export const E_PATH = ['Enrollment created', 'Payment Done', 'Consent Signed', 'Sample Collected', 'Sample received at lab', 'Sample approved / rejected'];
export const E_CLS = { 'Consent pending': 'p-fu', 'Consent Signed': 's-fu', 'Kit Received': 's-fu', 'Sample Collected': 's-fu', 'Sample received at lab': 's-fu', 'Sample approved': 'p-con', 'Sample rejected': 'p-den', 'Refund processed': 'p-inv' };
export const SALUTATIONS = ['Mrs.', 'Ms.', 'Mr.', 'Dr.'];

export const ENR = [];
export const enrOf = (leadId) => ENR.find((e) => e.leadId === leadId);
export const nextEnrId = () => 'ENR-26-' + String(ENR.reduce((m, e) => Math.max(m, +e.id.slice(-4)), 0) + 1).padStart(4, '0');

// Placeholder address for the prototype, built from a contact's city.
export function addressOf(c) {
  const n = +String(c.id).slice(3) || 0, city = c.city || 'Abu Dhabi';
  return ['Villa ' + (12 + (n * 7) % 70), 'Street ' + (3 + (n * 5) % 40), city].concat(c.emirate && c.emirate !== city ? [c.emirate] : []).join(', ');
}

// Furthest funnel step for each status. Kit Received has no step of its own. Neither does Refund processed,
// so the status before the refund is kept in `reached`. The last step shows the outcome once it is known.
const STEP = { 'Consent pending': 1, 'Consent Signed': 2, 'Kit Received': 2, 'Sample Collected': 3, 'Sample received at lab': 4, 'Sample approved': 5, 'Sample rejected': 5 };
export function enrPath(e) {
  const at = e.status === 'Refund processed' ? e.reached : e.status, i = STEP[at];
  const pub = /^Public/.test(e.plan || ''); // by plan, so editing the banking type never hides a payment
  return E_PATH.map((label, k) => {
    let cls = '';
    if (k === 5) cls = i < 5 ? '' : (at === 'Sample rejected' ? 'lost' : 'ok');
    else if (k <= i) cls = pub && k === 1 ? 'skip' : (k === i ? 'cur' : 'done');
    return { label: k === 5 && i === 5 ? at : (pub && k === 1 ? 'Payment (N/A)' : label), cls, done: cls === 'done' || cls === 'cur' || cls === 'ok', lost: cls === 'lost', cur: k === i ? 'step' : 'false' };
  });
}
// lead, enrollment ID, enrolled on, last updated, status, extras
const SEED = [
  ['sneha', '0412', '10 Dec 2026', '10 Dec 2026, 12:05', 'Consent pending'],
  ['kavya', '0409', '04 Dec 2026', '12 Dec 2026, 10:20', 'Kit Received'],
  ['ritika', '0388', '21 Nov 2026', '08 Dec 2026, 15:40', 'Sample approved', { cert: 'Issued' }],
  ['lakshmi', '0405', '09 Dec 2026', '09 Dec 2026, 16:10', 'Consent Signed'],
  ['pooja', '0418', '14 Dec 2026', '14 Dec 2026, 14:35', 'Consent pending'],
  ['harini', '0397', '01 Dec 2026', '06 Dec 2026, 11:50', 'Kit Received', { collection: 'Missed' }],
  ['salama', '0379', '14 Nov 2026', '11 Dec 2026, 09:30', 'Refund processed', { collection: 'Missed', reached: 'Kit Received', refundOn: '11 Dec 2026' }],
  ['ameena', '0394', '26 Nov 2026', '15 Dec 2026, 08:20', 'Sample Collected'],
  ['salma', '0391', '23 Nov 2026', '13 Dec 2026, 17:10', 'Sample received at lab'],
  ['nouf', '0374', '10 Nov 2026', '09 Dec 2026, 13:15', 'Sample rejected']
];
// Kit dispatches for enrollments that are past Consent Signed: kit numbers, driver, handoff.
const DISPATCH = {
  kavya: [['KIT-26-0231'], 'Imran Khan', '06 Dec 2026, 10:15'],
  ritika: [['KIT-26-0198'], 'Joseph Mathew', '23 Nov 2026, 14:30'],
  harini: [['KIT-26-0224'], 'Imran Khan', '03 Dec 2026, 09:45'],
  salama: [['KIT-26-0186'], 'Rashid Mahmood', '16 Nov 2026, 11:00'],
  ameena: [['KIT-26-0212', 'KIT-26-0213'], 'Joseph Mathew', '28 Nov 2026, 16:10'],
  salma: [['KIT-26-0205'], 'Rashid Mahmood', '25 Nov 2026, 12:20'],
  nouf: [['KIT-26-0179'], 'Imran Khan', '12 Nov 2026, 15:05']
};
// Copies what the create form would have copied from the lead. contacts.js adds date of birth, address etc.
export function seedEnrollments(byId) {
  SEED.forEach((r) => {
    const l = byId[r[0]], x = DISPATCH[r[0]];
    ENR.push(Object.assign({ id: 'ENR-26-' + r[1], leadId: l.id, salutation: 'Mrs.', name: l.name, eid: l.emiratesId, phone: l.phone, email: l.email, mrn: l.mrn || '', banking: l.banking,
      hospital: l.hospital, edd: l.edd, assignee: l.assignee, plan: l.plan, amt: l.amt, status: r[4], reached: r[4], created: r[2] + ', 10:30', upd: r[3], dispatches: x ? [{ kits: x[0], driver: x[1], at: x[2] }] : [] }, r[5]));
  });
}
