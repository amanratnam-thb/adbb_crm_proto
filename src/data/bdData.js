// Sample data for the Business Development workspace. All names are fictional; phones are masked.
// Generated from a fixed seed so the prototype looks the same on every load.

let seed = 42;
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const pickN = (a, n) => { const c = a.slice(), out = []; while (out.length < n && c.length) out.push(c.splice(Math.floor(rnd() * c.length), 1)[0]); return out; };
const int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const pad = (n, w) => String(n).padStart(w, '0');

// Status colours (pill classes).
export const ACC_ST = { 'Prospect': 'p-new', 'Empanelling': 'p-fu', 'Active Contracted': 'p-con', 'Inactive': 'p-inv' };
export const LEAD_ST = { 'New': 'p-new', 'Contacted': 'p-fu', 'Qualified': 'p-pur', 'Converted': 'p-con', 'Disqualified': 'p-den' };
export const TASK_ST = { 'Pending': 'p-fu', 'In Progress': 'p-new', 'Done': 'p-con', 'Cancelled': 'p-inv' };
export const OUT_ST = { 'Positive': 'p-con', 'Neutral': 'p-inv', 'Negative': 'p-den' };
export const REF_ST = { 'New': 'p-new', 'Valid': 'p-pur', 'Follow Up': 'p-fu', 'Converted': 'p-con', 'Denied': 'p-den', 'Invalid': 'p-inv' };

export const TODAY = new Date(2026, 11, 16, 10, 0);
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export function fmtD(d) { return d ? pad(d.getDate(), 2) + ' ' + MON[d.getMonth()] + '’' + String(d.getFullYear()).slice(2) : '—'; }
export function fmtDT(d) {
  if (!d) return '—';
  const h = d.getHours(), m = d.getMinutes();
  return fmtD(d) + ' ' + (((h + 11) % 12) + 1) + ':' + pad(m, 2) + (h < 12 ? ' AM' : ' PM');
}
const daysAgo = (lo, hi) => { const d = new Date(TODAY); d.setDate(d.getDate() - int(lo, hi)); d.setHours(int(8, 19), int(0, 59)); if (d > TODAY) d.setHours(8); return d; };
const daysAhead = (from, lo, hi) => { const d = new Date(from); d.setDate(d.getDate() + int(lo, hi)); d.setHours(int(9, 18), pick([0, 15, 30, 45])); return d; };
const phone = () => '+971 5' + pick(['0', '2', '4', '5', '6', '8']) + ' ••• ' + pad(int(0, 9999), 4);

export const ME = 'Maryam Al Blooshi';
export const TEAM = ['Maryam Al Blooshi', 'Khalid Al Marri', 'Saif Al Nuaimi', 'Sara Al Hosani'];
const OTHERS = ['Hamdan Al Dhaheri', 'Shamsa Al Ketbi', 'Faisal Al Romaithi'];
export const ASSIGNEES = TEAM.concat(OTHERS);

export const REGIONS = {
  'Abu Dhabi City': ['Al Reem Island', 'Khalifa City', 'Al Bateen', 'Al Mushrif', 'Saadiyat', 'Mussafah', 'MBZ City', 'Yas Island'],
  'Al Ain': ['Al Jimi', 'Al Mutawaa', 'Al Ain Central'],
  'Al Dhafra': ['Ruwais', 'Madinat Zayed'],
  'Dubai': ['Dubai Healthcare City', 'Jumeirah', 'Al Barsha'],
  'Northern Emirates': ['Sharjah', 'Ajman', 'Ras Al Khaimah']
};

// [name, type]
const ACCOUNT_SEED = [
  ['Al Bateen Women’s Hospital', 'Hospital'], ['Yas Family Hospital', 'Hospital'], ['Mussafah Mother & Child Hospital', 'Hospital'],
  ['Al Ain Valley Hospital', 'Hospital'], ['Ruwais Community Hospital', 'Hospital'], ['Saadiyat Medical Centre', 'Hospital'],
  ['Reem Island Fertility Clinic', 'Clinic'], ['Bloom IVF Centre', 'Clinic'], ['Mother Care OB-GYN Clinic', 'Clinic'],
  ['Al Mushrif Family Clinic', 'Clinic'], ['Hudayriat Women’s Clinic', 'Clinic'], ['Marina Paediatrics', 'Clinic'],
  ['Jumeirah Maternity Clinic', 'Clinic'], ['Sharjah Women’s Wellness Centre', 'Clinic'],
  ['Dr. Layla Al Hashimi', 'Doctor'], ['Dr. Rania Haddad', 'Doctor'], ['Dr. Priya Menon', 'Doctor'], ['Dr. Khalid Al Suwaidi', 'Doctor'],
  ['Dr. Nadia Farouk', 'Doctor'], ['Dr. Sameer Joshi', 'Doctor'], ['Dr. Huda Al Mazrouei', 'Doctor'],
  ['Falcon Crest Aviation', 'Corporate'], ['Gulf Crescent Energy', 'Corporate'], ['Horizon Sands Properties', 'Corporate'],
  ['Capital Bay Bank', 'Corporate'], ['Desert Rose Hospitality', 'Corporate'], ['Pearl Coast Logistics', 'Corporate'],
  ['[INS] Oasis Health Insurance', 'Insurance Provider'], ['[INS] Falcon Care Insurance', 'Insurance Provider'],
  ['[TPA] MedLink Administrators', 'TPA'], ['[TPA] CareBridge TPA', 'TPA']
];
const ACC_STATUS = ['Prospect', 'Prospect', 'Empanelling', 'Active Contracted', 'Active Contracted', 'Inactive'];

export const accounts = ACCOUNT_SEED.map(([name, type], i) => {
  const region = rnd() < 0.6 ? 'Abu Dhabi City' : pick(Object.keys(REGIONS));
  const created = daysAgo(30, 220), updated = daysAgo(0, 25);
  return {
    id: 'B2BA-' + pad(i + 3, 5), name, type, category: pick(['A Plus', 'A Plus', 'A', 'B', 'C']), status: pick(ACC_STATUS),
    assignee: pick(ASSIGNEES), region, area: pick(REGIONS[region]), created, updated: updated < created ? created : updated, openDeals: 0
  };
}).reverse();

const FIRST_F = ['Mariam', 'Fatima', 'Aisha', 'Noura', 'Hessa', 'Shamma', 'Latifa', 'Moza', 'Alia', 'Reem', 'Hind', 'Salama', 'Amna', 'Khawla', 'Sara', 'Lina', 'Dana', 'Priya', 'Anjali', 'Grace', 'Maria', 'Elena', 'Rania', 'Yasmin'];
const FIRST_M = ['Ahmed', 'Mohammed', 'Khalid', 'Omar', 'Saeed', 'Hamad', 'Rashid', 'Yousef', 'Rahul', 'Vikram', 'John', 'Daniel', 'Tariq', 'Karim'];
const LAST = ['Al Mazrouei', 'Al Nuaimi', 'Al Ketbi', 'Al Shamsi', 'Al Hammadi', 'Al Mansoori', 'Al Suwaidi', 'Al Dhaheri', 'Al Kaabi', 'Al Falasi', 'Al Qubaisi', 'Al Remeithi', 'Al Zaabi', 'Haddad', 'Khoury', 'Fernandes', 'Thomas', 'Pillai', 'Santos', 'Rahman'];
const person = () => { const f = rnd() < 0.62; return { first: pick(f ? FIRST_F : FIRST_M), last: pick(LAST), gender: f ? 'Female' : 'Male' }; };
const emailOf = (p, acc) => (p.first + '.' + p.last.replace(/^Al /, '')).toLowerCase().replace(/[^a-z.]/g, '') + '@' + acc.name.replace(/^\[.*?\]\s*/, '').replace(/^Dr\.\s*/, '').split(' ').slice(0, 2).join('').toLowerCase().replace(/[^a-z]/g, '') + '.example.com';

const ROLE_BY_TYPE = {
  Hospital: ['Head of Obstetrics', 'Medical Director', 'Nurse Manager', 'Procurement Head', 'OB-GYN Consultant'],
  Clinic: ['Clinic Manager', 'OB-GYN Consultant', 'Medical Director'],
  Doctor: ['OB-GYN Consultant'],
  Corporate: ['HR Manager', 'Benefits Manager', 'CFO', 'Wellness Lead'],
  'Insurance Provider': ['Product Manager', 'Provider Relations', 'Medical Officer'],
  TPA: ['Provider Relations', 'Operations Head']
};
export const SPECIALITY = ['Obstetrics & Gynaecology', 'Fetal Medicine', 'Neonatology', 'Reproductive Medicine', 'Paediatrics'];

export const contacts = [];
accounts.slice().reverse().forEach((acc) => {
  const n = acc.type === 'Doctor' ? 1 : int(1, 3);
  for (let k = 0; k < n; k++) {
    const p = acc.type === 'Doctor' && k === 0 ? { first: acc.name.split(' ')[1], last: acc.name.split(' ').slice(2).join(' '), gender: pick(['Female', 'Male']) } : person();
    const role = pick(ROLE_BY_TYPE[acc.type]);
    const clinical = /OB-GYN|Obstetrics|Medical|Nurse/.test(role);
    const title = clinical && role !== 'Nurse Manager' ? 'Dr' : (p.gender === 'Female' ? pick(['Ms', 'Mrs']) : 'Mr');
    contacts.push({
      id: 'B2BC-' + pad(contacts.length + 11, 5), name: title + ' ' + p.first + ' ' + p.last, first: p.first, last: p.last, gender: rnd() < 0.08 ? 'Prefer not to say' : p.gender,
      mobile: phone(), email: rnd() < 0.88 ? emailOf(p, acc) : '', role, account: acc.name, accounts: [acc.name], accountArea: acc.area + ', ' + acc.region,
      speciality: clinical ? pick(SPECIALITY) : '', channel: pick(['Phone', 'Email', 'WhatsApp']),
      authority: pick(['Decision Maker', 'Influencer', 'Influencer', 'Champion', 'Gatekeeper']), assignee: acc.assignee, created: daysAgo(5, 200)
    });
  }
});
contacts.reverse();
contacts.forEach((c, i) => {
  Object.assign(c, {
    title: c.name.split(' ')[0], roleType: c.speciality || c.role === 'Nurse Manager' ? 'Clinical' : { 'Procurement Head': 'Procurement', CFO: 'Finance', 'HR Manager': 'Human Resources', 'Benefits Manager': 'Human Resources' }[c.role] || 'Administrative',
    status: i % 9 === 4 ? 'Inactive' : 'Active', strength: ['Strong', 'Moderate', 'New', 'Moderate', 'Weak'][i % 5], kol: !!c.speciality && i % 4 === 0,
    qualifications: c.name.startsWith('Dr ') ? ['MBBS, MD', 'MBBS, MRCOG', 'MBBS, FRCOG', 'MD, PhD'][i % 4] : '', links: [{ account: c.account, freq: ['Monthly', 'Quarterly', 'Every 2 weeks', 'As needed'][i % 4] }]
  });
});
// Other records store the contact's name, so a rename is passed on to them.
export function renameContact(c, name) {
  const bare = (n) => n.replace(/^(Dr|Mr|Ms|Mrs) /, ''), was = c.name;
  if (was === name) return;
  [b2bLeads, deals, visits].forEach((list) => list.forEach((r) => { if (r.contactId ? r.contactId === c.id : r.contact === was && c.accounts.includes(r.account)) r.contact = name; }));
  tasks.forEach((r) => { if (r.contactId ? r.contactId === c.id : r.contact === bare(was) && c.accounts.includes(r.account)) r.contact = bare(name); });
}
// A contact can be linked to more than one account.
export const contactsOf = (acc) => contacts.filter((c) => c.accounts.includes(acc.name));

const LEAD_NAMES = {
  Hospital: ['Collection partner empanelment', 'Maternity ward awareness programme', 'Antenatal class tie-up', 'Public donation drive'],
  Clinic: ['OB-GYN referral tie-up', 'Antenatal class tie-up', 'Clinic brochure placement'],
  Doctor: ['Doctor referral programme', 'CME sponsorship', 'Patient education kit'],
  Corporate: ['Employee cord blood benefit', 'Maternity benefit add-on', 'Family wellness day'],
  'Insurance Provider': ['Cord blood insurance rider', 'Network listing'],
  TPA: ['TPA network empanelment']
};
export const b2bLeads = [];
for (let i = 0; i < 46; i++) {
  const acc = pick(accounts), cs = contactsOf(acc), c = cs.length ? pick(cs) : null, created = daysAgo(0, 120);
  b2bLeads.push({
    id: 'B2BL-' + pad(140 - i, 5), account: acc.name, contact: c ? c.name : '—', phone: c ? c.mobile : phone(), email: c && c.email ? c.email : '—',
    leadName: pick(LEAD_NAMES[acc.type]), source: pick(['Manually Created', 'Manually Created', 'Website', 'Phone', 'Email', 'Event']),
    channel: pick(['Walk In', 'Tender RFP', 'Trade Show', 'Website', 'Referral', 'Conference']),
    interest: pick(['Cord Blood Banking', 'Cord Tissue Banking', 'Public Donation', 'Corporate Benefit', 'Antenatal Education']),
    assignee: rnd() < 0.1 ? '' : pick(ASSIGNEES), created, due: rnd() < 0.1 ? null : daysAhead(created, 2, 20),
    status: pick(['New', 'New', 'New', 'Contacted', 'Contacted', 'Qualified', 'Converted', 'Disqualified'])
  });
}
b2bLeads.forEach((l, i) => { l.priority = ['Medium', 'High', 'Low', 'Medium', 'Low'][i % 5]; });
b2bLeads.sort((a, b) => b.created - a.created);

export const STAGES = ['Qualification', 'Preparation', 'Submission & Negotiation', 'Contracting', 'Closed'];
export const SUB_STATUS = ['In Progress', 'Pending Internal Input', 'Pending Approval', 'Rework Required', 'On Hold', 'Completed', 'Won', 'Lost'];
// Won and Lost are only available once the deal is Closed.
export const subsFor = (stage) => (stage === 'Closed' ? SUB_STATUS : SUB_STATUS.filter((s) => s !== 'Won' && s !== 'Lost'));
export const DEAL_TYPES = ['RFP/RFQ', 'Tender', 'Business Development']; // fixed once the deal is created
export const UNITS = ['Biogenix', 'IROS', 'Abu Dhabi BioBank'];
export const STAGE_ST = { 'Qualification': 'p-new', 'Preparation': 'p-new', 'Submission & Negotiation': 'p-pur', 'Contracting': 'p-pur', 'Closed': 'p-inv' };
export const SUB_ST = { 'In Progress': 'p-new', 'Pending Internal Input': 'p-fu', 'Pending Approval': 'p-fu', 'Rework Required': 'p-fu', 'On Hold': 'p-inv', 'Completed': 'p-con', 'Won': 'p-con', 'Lost': 'p-den' };
// Suggested win probability, as text for the form field. Placeholder values.
const PROB = { 'Qualification': '10', 'Preparation': '30', 'Submission & Negotiation': '55', 'Contracting': '80' };
export const probOf = (stage, sub) => (sub === 'Won' ? '100' : sub === 'Lost' ? '0' : PROB[stage] || '');
// Approximate US dollar rates, only used to sort deals in different currencies by value.
const USD = { USD: 1, AED: 0.2723, EUR: 1.1, GBP: 1.3, SAR: 0.2667 };
export const CURRENCIES = Object.keys(USD);
export const toUsd = (cur, n) => (n == null ? null : n * USD[cur]);
export const SERVICE_LINES = ['Cord Blood Banking', 'Cord Tissue Banking', 'Public Donation Programme', 'Corporate Wellness', 'Antenatal Education', 'Doctor CME'];
const DEAL_NAMES = ['Employee cord blood benefit', 'Collection partner agreement', 'Referral programme', 'Antenatal class series', 'Insurance rider launch', 'Public donation drive', 'CME sponsorship', 'Maternity package bundle'];
export const deals = [];
for (let i = 0; i < 38; i++) {
  const acc = pick(accounts), stage = pick(STAGES), created = daysAgo(0, 140), con = contactsOf(acc)[0];
  const sub = stage === 'Closed' ? (i % 3 ? 'Won' : 'Lost') : SUB_STATUS[[0, 0, 1, 2, 0, 3, 4, 5][i % 8]], currency = i % 4 === 1 ? 'AED' : 'USD';
  deals.push({
    id: 'B2BD-' + pad(114 - i, 5), name: pick(DEAL_NAMES), account: acc.name,
    contact: con.name, contactId: con.id, stage, sub, currency, unit: UNITS[[2, 2, 0, 1][i % 4]], type: pick(DEAL_TYPES), value: pick([0, 25, 40, 60, 75, 120, 180, 250, 400, 650]) * 1000,
    close: daysAhead(created, 20, 90), assignee: pick(ASSIGNEES), prob: +probOf(stage, sub), lines: pickN(SERVICE_LINES, int(1, 3)), created
  });
  if (stage !== 'Closed') acc.openDeals += 1;
}
deals.forEach((d) => { d.valueUsd = toUsd(d.currency, d.value); });
deals.sort((a, b) => b.created - a.created);

// Activities (the module was called Visits, and the code still uses that name).
export const ACTIVITY_TYPES = ['Onsite Visit', 'Teams Meeting', 'Field Visit', 'Email', 'Call', 'CME', 'Awareness Session', 'Event', 'Other'];
// Geofencing (is the check-in close to the account?) only applies to these types.
export const GEO_TYPES = ['Onsite Visit', 'Field Visit'];
const BRIEFS = ['Discussed the collection process. Promoted private cord blood banking.', 'Reviewed referral volumes. Promoted cord tissue banking.', 'Covered antenatal class topics. Promoted public donation.', 'Went through pricing and contract terms. Promoted the maternity package.'];
const NEXT = ['Send the proposal', 'Schedule a follow-up call', 'Share brochures', 'Arrange a meeting with management'];
export const visits = [];
for (let i = 0; i < 44; i++) {
  const acc = pick(accounts), cs = contactsOf(acc), checkIn = daysAgo(0, 90), open = rnd() < 0.22;
  const out = open ? null : new Date(checkIn.getTime() + int(20, 150) * 60000);
  visits.push({
    id: 'B2BV-' + pad(142 - i, 5), account: acc.name, type: pick(ACTIVITY_TYPES),
    contact: cs.length ? pick(cs).name : '—', assignee: pick(ASSIGNEES), checkIn, checkOut: out,
    outcome: open ? '' : pick(['Positive', 'Positive', 'Neutral', 'Negative']), distance: rnd() < 0.15 ? int(150, 4800) + rnd() : int(0, 40) + rnd()
  });
}
visits.forEach((v, i) => {
  v.conversion = v.checkOut ? { Positive: 65, Neutral: 40, Negative: 5 }[v.outcome] + (i % 6) * 5 : null;
  v.remarks = v.checkOut ? BRIEFS[i % 4] : '';
  v.nextAction = v.checkOut ? NEXT[i % 4] : '';
  v.geofence = GEO_TYPES.includes(v.type) && i % 5 !== 0;
  if (!v.geofence) v.distance = null;
  // A contact is never newer than an activity with them.
  contacts.filter((c) => c.name === v.contact && c.account === v.account && c.created > v.checkIn).forEach((c) => { c.created = new Date(v.checkIn - 86400000); });
});
visits.sort((a, b) => b.checkIn - a.checkIn);

const TASK_NAMES = ['Geo-flagged activity at %', 'Send cord blood brochure to %', 'Prepare proposal for %', 'Follow up on contract with %', 'Schedule CME session at %', 'Internal approval for discount, %', 'Collect signed MoU from %', 'Plan antenatal class at %'];
export const tasks = [];
for (let i = 0; i < 40; i++) {
  const acc = pick(accounts), cs = contactsOf(acc), created = daysAgo(0, 60);
  tasks.push({
    id: 'B2BT-' + pad(108 - i, 5), name: pick(TASK_NAMES).replace('%', acc.name), account: acc.name, contact: rnd() < 0.6 && cs.length ? pick(cs).name.replace(/^(Dr|Mr|Ms|Mrs) /, '') : '—',
    status: pick(['Pending', 'Pending', 'In Progress', 'In Progress', 'Done', 'Cancelled']), assignee: pick(ASSIGNEES),
    type: pick(['Internal', 'Callback', 'Approval', 'Site Visit', 'Follow Up', 'Email']), priority: pick(['High', 'High', 'Medium', 'Low']),
    due: rnd() < 0.08 ? null : daysAhead(created, 1, 25), created
  });
}
// Automation rule: a contract 60 or 30 days from expiry raises a renewal task for the account owner.
accounts.filter((a) => a.status === 'Active Contracted').slice(0, 5).forEach((acc, i) => {
  const at = (days, h) => new Date(2026, 11, 16 + days, h, 0), made = -i * 3;
  tasks.push({
    id: 'B2BT-' + pad(113 - i, 5), name: 'Renew contract with ' + acc.name + ' (expires in ' + (i % 2 ? 30 : 60) + ' days)', account: acc.name,
    contact: (contactsOf(acc)[0] || { name: '—' }).name.replace(/^(Dr|Mr|Ms|Mrs) /, ''), status: ['Pending', 'Pending', 'In Progress', 'In Progress', 'Done'][i],
    assignee: acc.assignee, type: 'Contract Renewal', priority: 'Medium', due: at(made + 14, 17), created: at(made, 9)
  });
});
tasks.sort((a, b) => b.created - a.created);

const OPPS = ['Private cord blood', 'Cord tissue', 'Public donation', 'Antenatal class', 'Placenta tissue'];
const REF_HOSP = accounts.filter((a) => a.type === 'Hospital' || a.type === 'Clinic').map((a) => a.name);
export const referralLeads = [];
for (let i = 0; i < 64; i++) {
  const p = { first: pick(FIRST_F), last: pick(LAST) }, created = daysAgo(0, 75), src = pick(['Doctor Referral', 'Doctor Referral', 'Website', 'WhatsApp Bot', 'Hospital Desk', 'Event']);
  const status = pick(['New', 'New', 'New', 'Valid', 'Follow Up', 'Follow Up', 'Converted', 'Converted', 'Denied', 'Invalid']);
  referralLeads.push({
    id: String(2448 - i * 3), name: p.first + ' ' + p.last, phone: phone(), mrn: rnd() < 0.55 ? 'MRN-' + int(200000, 209999) : '',
    weeks: int(14, 38), hospital: pick(REF_HOSP), source: src,
    subSource: src === 'Doctor Referral' ? pick(['Dr. Layla Al Hashimi', 'Dr. Rania Haddad', 'Dr. Priya Menon', 'Dr. Nadia Farouk']) : (src === 'Event' ? 'Mother & Baby Expo' : ''),
    campaign: src === 'Website' ? pick(['Google Ads, Dec', 'Instagram, Winter', '']) : '',
    event: pick(['Antenatal class', 'Doctor visit referral', 'Mother & Baby Expo', 'Hospital desk enquiry', 'Website enquiry']),
    opps: status === 'Invalid' ? [] : pickN(OPPS, int(1, 3)), assignee: rnd() < 0.15 ? '' : pick(ASSIGNEES), created, due: daysAhead(created, 1, 10), status,
    priority: pick(['High', 'Medium', 'Medium', 'Low'])
  });
}
referralLeads.sort((a, b) => b.created - a.created);

// ---------- account details ----------
const CITIES = ['Khalifa City', 'MBZ City', 'Ruwais', 'Madinat Zayed'];
const NOTES = { Hospital: 'Key maternity partner. Prefers morning meetings.', Clinic: 'Refers expectant mothers in their second trimester.', Doctor: 'Interested in CME sessions for the clinic team.', Corporate: 'Looking at cord blood banking as an employee benefit.', 'Insurance Provider': 'Exploring a cord blood rider for family plans.', TPA: '' };
accounts.forEach((a, i) => {
  const north = a.region === 'Northern Emirates', city = north || CITIES.includes(a.area) ? a.area : (a.region === 'Abu Dhabi City' ? 'Abu Dhabi' : a.region);
  Object.assign(a, {
    legacy: i % 3 ? '' : 'LGC-' + (1040 + i * 7), salesList: i % 4 !== 3, quality: ['Verified', 'Self Verified', 'Self Verified', 'Unverified'][i % 4], second: i % 3 === 1 ? [ASSIGNEES.find((x) => x !== a.assignee)] : [],
    addr1: 'Building ' + (3 + (i * 11) % 80), addr2: 'Street ' + (2 + (i * 7) % 40), country: 'United Arab Emirates', state: north || a.region === 'Dubai' ? city : 'Abu Dhabi', city, pobox: String(20140 + i * 613),
    website: 'www.' + a.name.replace(/^\[.*?\]\s*/, '').toLowerCase().replace(/[^a-z]/g, '') + '.example.com', remarks: NOTES[a.type], geo: null
  });
  // An account and its contacts are never newer than the records linked to them.
  const dates = [].concat(...[b2bLeads, deals, tasks, contacts].map((l) => l.filter((r) => r.account === a.name).map((r) => r.created)), visits.filter((v) => v.account === a.name).map((v) => v.checkIn));
  const first = Math.min(a.created, ...dates.map((d) => d - 86400000)); if (first < a.created) a.created = new Date(first);
});
// Records link to an account by its name, so a rename is passed on to them.
export function renameAccount(a, name) {
  const was = a.name;
  if (was === name) return;
  [b2bLeads, deals, visits, tasks].forEach((l) => l.forEach((r) => { if (r.account === was) r.account = name; }));
  contacts.forEach((c) => {
    c.accounts = c.accounts.map((x) => (x === was ? name : x)); c.links.forEach((l) => { if (l.account === was) l.account = name; });
    if (c.account === was) c.account = name;
  });
  referralLeads.forEach((r) => { if (r.hospital === was) r.hospital = name; });
}
visits.forEach((v) => { v.outcomeTab = v.checkOut ? v.outcome : 'Checked in'; }); // status tab of the activity
tasks.concat(referralLeads).forEach((t) => { t.prioN = { High: 3, Medium: 2, Low: 1 }[t.priority]; }); // for sorting
