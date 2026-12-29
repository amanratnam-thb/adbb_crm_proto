// Call log sample data for Cord Blood Operations. Fixed seed, so the prototype looks the same on every load.
// Callers are the sample contacts, plus a few numbers that aren't in Contacts yet.
import { contacts, contactsByPhone, leadsOf } from './contacts.js';
import { cbTasks } from './cbTasksData.js';
import { maskPhone } from './phone.js';

let seed = 11;
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));

const HOSTS = { 'Maryam Al Blooshi': 'ADBB-AUH-CC01', 'Khalid Al Marri': 'ADBB-AUH-CC02', 'Saif Al Nuaimi': 'ADBB-AUH-CC03', 'Sara Al Hosani': 'ADBB-AIN-CC01' };
const CAMPAIGNS = ['cord-blood-awareness-q4-2026', 'antenatal-classes-danat-2026', 'corniche-maternity-dec-2026', 'public-banking-drive-2026', 'al-ain-expo-2026'];
export const DISPOSITIONS = ['Enquiry answered', 'Interested, lead to follow up', 'Appointment booked', 'Callback requested', 'Not interested', 'No answer', 'Wrong number'];
// Calls that can be closed without linking a contact.
export const NO_CONTACT = ['No answer', 'Wrong number'];

const two = (n) => String(n).padStart(2, '0');
export const fmtDur = (s) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(two).join(':');
const NEW_NUMBERS = [['55', '6184'], ['50', '9027'], ['54', '3350'], ['56', '1478'], ['58', '7261']];

export const callLogs = [];
for (let i = 0; i < 68; i++) {
  const at = new Date(2026, 11, 16 - Math.floor(i / 7), i < 7 ? 8 : int(8, 18), int(0, 59), int(0, 59));
  const type = pick(['Incoming', 'Incoming', 'Incoming', 'Outgoing', 'Outgoing', 'Missed']);
  const known = rnd() < 0.85 ? pick(contacts) : null, fresh = pick(NEW_NUMBERS);
  const code = known ? known.code : '+971', digits = known ? known.digits : fresh[0] + '000' + fresh[1];
  const agent = pick(Object.keys(HOSTS)), closed = rnd() < (i < 14 ? 0.3 : 0.7);
  const same = known ? contactsByPhone(code, digits) : [];
  const contactId = same.length === 1 || (known && closed) ? known.id : '';
  const disposition = !closed ? '' : (!contactId ? pick(NO_CONTACT) : (type === 'Missed' ? 'Callback requested' : pick(DISPOSITIONS.slice(0, type === 'Outgoing' ? 6 : 5))));
  callLogs.push({ at, type, code, digits, phone: maskPhone(code, digits), contactId, agent: type === 'Missed' ? '' : agent, handler: agent, host: HOSTS[agent], campaign: pick(CAMPAIGNS), source: 'telephony',
    secs: type === 'Missed' ? int(8, 32) : (disposition === 'No answer' ? int(12, 30) : int(18, 540)), status: closed ? 'Closed' : 'Open', disposition, remarks: '' });
}
callLogs.sort((a, b) => b.at - a.at);
callLogs.forEach((c, i) => {
  c.id = Math.floor(c.at / 1000) + '.' + (786 - i);
  const end = new Date(c.at.getTime() + c.secs * 1000), who = contacts.find((x) => x.id === c.contactId);
  c.log = [{ at: c.at, ti: { Incoming: 'Call Received', Outgoing: 'Call Placed', Missed: 'Call Missed' }[c.type], rm: 'Campaign: ' + c.campaign, by: c.type === 'Outgoing' ? c.agent : 'System' }];
  if (who) c.log.unshift({ at: c.at, ti: 'Contact Linked', rm: who.name + ', matched on phone number', by: 'System' });
  if (c.disposition) c.log.unshift({ at: new Date(end.getTime() + 60000), ti: 'Call Disposed', rm: c.disposition, by: c.handler });
});

export const contactOf = (c) => contacts.find((x) => x.id === c.contactId);
// Leads and tasks for every contact on a number.
export function linksOf(list) {
  const leads = [].concat(...list.map(leadsOf)), ids = leads.map((l) => l.lid);
  return { leads, tasks: cbTasks.filter((t) => ids.includes(t.leadId)) };
}
export const linksOfCall = (c) => linksOf(contactsByPhone(c.code, c.digits));

// Telephony events behind the call, for the Trace tab.
export function traceOf(c) {
  const out = [], t = (s) => new Date(c.at.getTime() + s * 1000), add = (s, event, detail) => out.push({ at: t(s), event, detail });
  if (c.type === 'Outgoing') {
    add(0, 'Dialled', 'From ' + c.host + ' by ' + c.agent);
    add(2, 'Ringing', c.phone);
    if (c.disposition === 'No answer') add(c.secs, 'No answer', 'Rang for ' + (c.secs - 2) + ' seconds');
    else { add(9, 'Answered', 'Connected to ' + c.agent); add(c.secs, 'Call ended', 'Duration ' + fmtDur(c.secs)); }
  } else {
    add(0, 'Call received', c.phone);
    add(1, 'Routed', 'Queue: cord-blood-enquiries');
    add(3, 'Ringing', c.host);
    if (c.type === 'Missed') add(c.secs, 'Missed', 'Caller hung up before an agent answered');
    else { add(8, 'Answered', 'Connected to ' + c.agent); add(c.secs, 'Call ended', 'Duration ' + fmtDur(c.secs)); }
  }
  return out;
}

// Upcoming appointments by lead. Placeholder until appointments are designed.
const APPOINTMENTS = {
  sana: ['Counselling session', '17 Dec 2026, 11:00 AM'],
  aisha: ['Counselling session', '18 Dec 2026, 04:30 PM'],
  sneha: ['Consent signing', '18 Dec 2026, 10:00 AM'],
  ananya: ['Plan discussion', '19 Dec 2026, 12:15 PM']
};
export const appointmentsOf = (leads) => leads.filter((l) => APPOINTMENTS[l.id]).map((l) => ({ what: APPOINTMENTS[l.id][0], when: APPOINTMENTS[l.id][1], where: l.hospital, who: l.name }));
