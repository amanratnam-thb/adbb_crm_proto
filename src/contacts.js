// Cord Blood Operations contacts (patients). Every sample lead has a contact; the rest are existing
// patients and family members. Names and details are fictional. Create Lead picks its patient from here.
import { BASE, BYID } from './logic.js';
import { maskPhone } from './phone.js';
import { ENR, addressOf } from './enrollments.js';

const TODAY = new Date(2026, 11, 16, 10, 0);
export const CITY = {
  'Abu Dhabi': 'Abu Dhabi', 'Al Ain': 'Abu Dhabi', 'Khalifa City': 'Abu Dhabi', 'MBZ City': 'Abu Dhabi', 'Madinat Zayed': 'Abu Dhabi', 'Ruwais': 'Abu Dhabi',
  'Dubai': 'Dubai', 'Sharjah': 'Sharjah', 'Ajman': 'Ajman', 'Umm Al Quwain': 'Umm Al Quwain', 'Ras Al Khaimah': 'Ras Al Khaimah', 'Fujairah': 'Fujairah'
};
export const NATIONALITIES = ['Emirati', 'Bahraini', 'British', 'Egyptian', 'Filipino', 'Indian', 'Jordanian', 'Kuwaiti', 'Lebanese', 'Omani', 'Pakistani', 'Saudi', 'Sudanese', 'Syrian', 'Other'];
export const GENDERS = ['Female', 'Male'];

let last = 1000;
const OPTIONAL = ['mrn', 'eid', 'email', 'gender', 'dob', 'nationality', 'city'];
const make = (c) => Object.assign({}, c, Object.fromEntries(OPTIONAL.map((k) => [k, c[k] || ''])), { id: 'CT-' + (++last), emirate: CITY[c.city] || '', phone: maskPhone(c.code, c.digits) });

// name, prefix, last 4, MRN, Emirates ID, email, gender, DOB, nationality, city, created
const EXTRA = [
  ['Sultan Al Mazrouei', '50', '1204', 'MRN-198820', '784-1990-5518203-7', 'sultan.almazrouei@example.com', 'Male', '1990-03-11', 'Emirati', 'Khalifa City', '2026-06-02'],
  ['Maha Al Mazrouei', '50', '1204', 'MRN-201377', '784-1998-2207461-3', '', 'Female', '1998-08-25', 'Emirati', 'Khalifa City', '2026-09-14'],
  ['Hamad Al Shamsi', '50', '9145', 'MRN-199046', '784-1988-7730152-9', 'hamad.alshamsi@example.com', 'Male', '1988-01-19', 'Emirati', 'Abu Dhabi', '2026-07-21'],
  ['Rawda Al Hosani', '50', '4653', 'MRN-202615', '784-1995-1184936-4', 'rawda.alhosani@example.com', 'Female', '1995-05-07', 'Emirati', 'MBZ City', '2026-10-08'],
  ['Shaikha Al Hosani', '50', '4653', '', '784-1997-6402815-1', '', 'Female', '1997-12-02', 'Emirati', 'MBZ City', '2026-10-08'],
  ['Anjali Varma', '55', '2381', 'MRN-200904', '784-1992-3349207-6', 'anjali.varma@example.com', 'Female', '1992-11-16', 'Indian', 'Abu Dhabi', '2026-08-30'],
  ['Yasmin Mansour', '56', '7742', 'MRN-201182', '784-1993-8105524-2', 'yasmin.mansour@example.com', 'Female', '1993-02-28', 'Egyptian', 'Dubai', '2026-09-03'],
  ['Rania Haddad', '52', '6093', '', '784-1989-4471608-8', 'rania.haddad@example.com', 'Female', '1989-07-13', 'Jordanian', 'Sharjah', '2026-09-27'],
  ['Grace Santos', '58', '3517', 'MRN-203308', '784-1994-9026371-5', 'grace.santos@example.com', 'Female', '1994-10-05', 'Filipino', 'Abu Dhabi', '2026-10-19'],
  ['Mahra Al Neyadi', '50', '8276', 'MRN-202041', '784-1996-5573914-0', 'mahra.alneyadi@example.com', 'Female', '1996-04-22', 'Emirati', 'Al Ain', '2026-09-22'],
  ['Lina Khoury', '54', '1960', '', '784-1991-2718043-3', '', 'Female', '1991-06-30', 'Lebanese', 'Dubai', '2026-11-04'],
  ['Ayesha Siddiqui', '55', '4408', 'MRN-203517', '784-1990-6650827-9', 'ayesha.siddiqui@example.com', 'Female', '1990-09-09', 'Pakistani', 'Ajman', '2026-11-11'],
  ['Wadima Al Mansouri', '56', '5129', 'MRN-201960', '784-1999-3092416-7', 'wadima.almansouri@example.com', 'Female', '1999-01-14', 'Emirati', 'Ruwais', '2026-09-18'],
  ['Emily Carter', '58', '9034', '', '784-1988-7816350-2', 'emily.carter@example.com', 'Female', '1988-12-20', 'British', 'Abu Dhabi', '2026-11-25']
];
const CITIES = ['Abu Dhabi', 'Khalifa City', 'Abu Dhabi', 'MBZ City', 'Abu Dhabi'];

// Newest first. Sample leads only have masked numbers, so the hidden digits are filled with 000.
export const contacts = EXTRA.map((r) => make({
  name: r[0], code: '+971', digits: r[1] + '000' + r[2], mrn: r[3], eid: r[4], email: r[5], gender: r[6], dob: r[7], nationality: r[8], city: r[9], created: new Date(r[10] + 'T11:00')
})).concat(BASE.filter((l) => l.status !== 'Invalid').map((l, i) => {
  const p = l.phone.split(' ');
  const year = l.emiratesId ? l.emiratesId.split('-')[1] : String(1988 + (i * 5) % 11);
  const c = make({ name: l.name, code: p[0], digits: p[1] + '000' + p[3], mrn: l.mrn, eid: l.emiratesId, email: l.email, gender: 'Female', nationality: 'Emirati',
    dob: year + '-' + String(1 + (i * 7) % 12).padStart(2, '0') + '-' + String(3 + (i * 11) % 25).padStart(2, '0'),
    city: /Al Ain/.test(l.hospital) ? 'Al Ain' : CITIES[i % CITIES.length], created: new Date(l.created.replace(',', '')) });
  l.contactId = c.id;
  ENR.filter((e) => e.leadId === l.id).forEach((e) => Object.assign(e, { dob: c.dob, gender: c.gender, nationality: c.nationality, address: addressOf(c) }));
  return c;
})).sort((a, b) => b.created - a.created);

export function addContact(c) {
  const row = make(Object.assign({ created: new Date(TODAY) }, c));
  contacts.unshift(row);
  return row;
}
// Matches on the visible digits. The real system should look up full numbers.
export const contactsByPhone = (code, digits) => contacts.filter((c) => c.phone === maskPhone(code, digits));
export const leadsOf = (c) => BASE.filter((l) => l.contactId === c.id);

// Prototype only: every patient has 2 duplicate leads on their number, one Follow-up and one Denied.
// A real sample lead is used when the patient has one with that status. Otherwise a demo lead is made,
// which has a details page but is not in the Leads list. The real system should look up real leads by phone.
const day = (d, time) => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace('Sept', 'Sep') + ', ' + time;
export function duplicateLeads(c) {
  const n = +c.id.slice(3) - 1000, made = (extra) => new Date(2026, 8, 3 + (n % 45) + extra);
  const demo = (k, status, x) => {
    const id = 'dup-' + c.id + '-' + k;
    if (!BYID[id]) {
      BYID[id] = Object.assign({ id, lid: 'LD-26-' + String(200 + n * 2 + k).padStart(4, '0'), contactId: c.id, name: c.name, phone: c.phone, email: c.email, emiratesId: c.eid, status, leadType: 'Cord Blood',
        banking: 'Private', payment: 'Not applicable', hospital: 'Corniche Hospital' }, x);
    }
    return id;
  };
  const real = (status) => (BASE.find((l) => l.contactId === c.id && l.status === status) || {}).id;
  return [
    real('Follow-up') || demo(0, 'Follow-up', { subStatus: 'Asked to call back later', score: 66, source: 'WhatsApp', assignee: 'Khalid Al Marri', priority: 'Medium', edd: '2027-02-11', created: day(made(0), '10:20'), upd: day(new Date(2026, 11, 8 + (n % 7)), '15:35') }),
    real('Denied') || demo(1, 'Denied', { subStatus: 'Cost concerns', score: 38, source: 'Telesales', assignee: 'Saif Al Nuaimi', priority: 'Low', edd: '2027-01-26', created: day(made(2), '12:05'), upd: day(made(13), '09:50') })
  ];
}
