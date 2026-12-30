// Data, business rules and view state. Ported from the <script> block of design/Main.dc.html.
import { DCLogic } from './dclogic.js';
import { maskPhone } from './phone.js';
import { inRange } from './ranges.js';
import { ENR, enrOf, nextEnrId, seedEnrollments, enrPath, E_STATUS, E_CLS } from './enrollments.js';

var BASE = [
  {id:'priya', lid:'LD-26-0431', name:'Mariam Al Mazrouei', score:82, status:'New', subStatus:'Enquiry', banking:'Private', leadType:'Cord Blood', edd:'2026-12-28', hospital:'Danat Al Emarat Hospital', source:'Website', assignee:'Maryam Al Blooshi', priority:'High', created:'14 Dec 2026, 10:42', upd:'14 Dec 2026, 10:42', phone:'+971 50 ••• 1204', email:'mariam.almazrouei@example.com'},
  {id:'ananya', emiratesId:'784-1994-3827164-5', lid:'LD-26-0398', name:'Fatima Al Nuaimi', score:91, status:'Follow-up', subStatus:'Ready to enroll', banking:'Private', leadType:'Cord Blood', edd:'2027-01-02', hospital:'Corniche Hospital', source:'DRO', assignee:'Khalid Al Marri', priority:'High', created:'02 Dec 2026, 16:05', upd:'14 Dec 2026, 11:30', phone:'+971 52 ••• 3871', email:'fatima.alnuaimi@example.com'},
  {id:'fatima', lid:'LD-26-0420', name:'Noura Al Ketbi', score:64, status:'Converted', subStatus:'Enrollment pending', banking:'Private', leadType:'Cord Blood', edd:'2027-02-20', hospital:'NMC Royal Hospital – Khalifa City', source:'Facebook', assignee:'Maryam Al Blooshi', priority:'Medium', created:'09 Dec 2026, 11:20', upd:'13 Dec 2026, 17:45', phone:'+971 55 ••• 6620', email:'noura.alketbi@example.com'},
  {id:'sneha', emiratesId:'784-1991-6042938-2', mrn:'MRN-204118', lid:'LD-26-0367', name:'Hessa Al Shamsi', score:96, status:'Converted', subStatus:'Enrolled', banking:'Private', leadType:'Cord Blood', edd:'2026-12-24', hospital:'Danat Al Emarat Hospital', source:'Hospital Database', assignee:'Saif Al Nuaimi', priority:'High', created:'18 Nov 2026, 09:15', upd:'10 Dec 2026, 12:05', phone:'+971 50 ••• 9145', email:'hessa.alshamsi@example.com'},
  {id:'kavya', mrn:'MRN-204097', lid:'LD-26-0372', name:'Shamma Al Hammadi', score:88, status:'Converted', subStatus:'Enrolled', banking:'Private', leadType:'Cord Blood', edd:'2027-01-10', hospital:'NMC Royal Hospital – Abu Dhabi', source:'Telesales', assignee:'Khalid Al Marri', priority:'Medium', created:'25 Nov 2026, 14:48', upd:'12 Dec 2026, 10:20', phone:'+971 56 ••• 2038', email:'shamma.alhammadi@example.com'},
  {id:'aisha', lid:'LD-26-0428', name:'Aisha Al Mansoori', score:73, status:'Follow-up', subStatus:'Ready to enroll', banking:'Private', leadType:'Cord Blood', edd:'2026-12-30', hospital:'Kanad Hospital', source:'Instagram', assignee:'Saif Al Nuaimi', priority:'High', created:'11 Dec 2026, 18:30', upd:'15 Dec 2026, 09:10', phone:'+971 50 ••• 4421', email:'aisha.almansoori@example.com'},
  {id:'meera', lid:'LD-26-0433', name:'Maitha Al Suwaidi', score:47, status:'New', subStatus:'Enquiry', banking:'Public', leadType:'Cord Blood', edd:'2027-03-15', hospital:'Corniche Hospital', source:'Website', assignee:'Maryam Al Blooshi', priority:'Low', created:'15 Dec 2026, 08:55', upd:'15 Dec 2026, 08:55', phone:'+971 54 ••• 7702', email:'maitha.alsuwaidi@example.com'},
  {id:'sana', lid:'LD-26-0425', name:'Latifa Al Dhaheri', score:58, status:'New', subStatus:'Counselling booked', banking:'Private', leadType:'Cord Blood', edd:'2027-01-08', hospital:'NMC Royal Hospital – MBZ City', source:'Facebook', assignee:'Khalid Al Marri', priority:'Medium', created:'13 Dec 2026, 12:10', upd:'13 Dec 2026, 12:10', phone:'+971 58 ••• 1196', email:'latifa.aldhaheri@example.com'},
  {id:'ritika', mrn:'MRN-203865', lid:'LD-26-0351', name:'Amna Al Kaabi', score:94, status:'Converted', subStatus:'Enrolled', banking:'Private', leadType:'Cord Blood', edd:'2026-11-30', hospital:'NMC Royal Hospital – Abu Dhabi', source:'Hospital Database', assignee:'Saif Al Nuaimi', priority:'High', created:'05 Nov 2026, 10:00', upd:'28 Nov 2026, 15:40', phone:'+971 50 ••• 5583', email:'amna.alkaabi@example.com'},
  {id:'lakshmi', mrn:'MRN-204072', lid:'LD-26-0369', name:'Alia Al Falasi', score:79, status:'Converted', subStatus:'Enrolled', banking:'Public', leadType:'Cord Blood', edd:'2027-01-05', hospital:'Corniche Hospital', source:'Hospital Database', assignee:'Maryam Al Blooshi', priority:'Medium', created:'20 Nov 2026, 11:00', upd:'09 Dec 2026, 16:10', phone:'+971 52 ••• 8047', email:'alia.alfalasi@example.com'},
  {id:'nadia', lid:'LD-26-0394', name:'Reem Al Qubaisi', score:67, status:'Converted', subStatus:'Enrolled', banking:'Private', leadType:'Cord Blood', edd:'2027-01-22', hospital:'Kanad Hospital', source:'DRO', assignee:'Saif Al Nuaimi', priority:'Medium', created:'01 Dec 2026, 13:25', upd:'15 Dec 2026, 18:00', phone:'+971 55 ••• 7310', email:'reem.alqubaisi@example.com'},
  {id:'pooja', mrn:'MRN-204156', lid:'LD-26-0371', name:'Moza Al Mheiri', score:85, status:'Converted', subStatus:'Enrolled', banking:'Private', leadType:'Cord Blood', edd:'2027-01-14', hospital:'NMC Royal Hospital – Abu Dhabi', source:'Website', assignee:'Khalid Al Marri', priority:'High', created:'22 Nov 2026, 17:05', upd:'14 Dec 2026, 14:35', phone:'+971 56 ••• 4419', email:'moza.almheiri@example.com'},
  {id:'harini', mrn:'MRN-203944', lid:'LD-26-0358', name:'Sheikha Al Remeithi', score:71, status:'Converted', subStatus:'Enrolled', banking:'Public', leadType:'Cord Blood', edd:'2026-12-12', hospital:'NMC Specialty Hospital – Al Ain', source:'WhatsApp', assignee:'Maryam Al Blooshi', priority:'Medium', created:'12 Nov 2026, 10:30', upd:'06 Dec 2026, 11:50', phone:'+971 50 ••• 6672', email:'sheikha.alremeithi@example.com'},
  {id:'salama', mrn:'MRN-203791', lid:'LD-26-0344', name:'Salama Al Ameri', score:76, status:'Converted', subStatus:'Enrolled', banking:'Private', leadType:'Cord Blood', edd:'2026-12-09', hospital:'Kanad Hospital', source:'DRO', assignee:'Saif Al Nuaimi', priority:'Medium', created:'30 Oct 2026, 12:40', upd:'11 Dec 2026, 09:30', phone:'+971 56 ••• 8813', email:'salama.alameri@example.com'},
  {id:'zoya', lid:'LD-26-0415', name:'Hind Al Zaabi', score:54, status:'Converted', subStatus:'Enrolled', banking:'Private', leadType:'Cord Blood', edd:'2027-01-18', hospital:'Danat Al Emarat Hospital', source:'Instagram', assignee:'Khalid Al Marri', priority:'Medium', created:'07 Dec 2026, 15:15', upd:'15 Dec 2026, 12:40', phone:'+971 54 ••• 3925', email:'hind.alzaabi@example.com'},
  {id:'divya', lid:'LD-26-0377', name:'Khawla Al Marzooqi', score:35, status:'Denied', subStatus:'Chose another bank', banking:'Private', leadType:'Cord Blood', edd:'2027-02-05', hospital:'NMC Royal Hospital – Khalifa City', source:'Website', assignee:'Maryam Al Blooshi', priority:'Low', created:'28 Nov 2026, 15:22', upd:'08 Dec 2026, 13:00', phone:'+971 52 ••• 0758', email:'khawla.almarzooqi@example.com'},
  {id:'unknown', lid:'LD-26-0422', name:'Unknown caller', score:31, status:'Invalid', subStatus:'Wrong number', banking:'', leadType:'', edd:'', hospital:'', source:'Telesales', assignee:'Khalid Al Marri', priority:'Low', created:'10 Dec 2026, 21:03', upd:'11 Dec 2026, 10:15', phone:'+971 50 ••• 0000', email:''},
  {id:'ameena', mrn:'MRN-203902', lid:'LD-26-0355', name:'Ameena Al Marar', score:87, status:'Converted', subStatus:'Enrolled', banking:'Private', leadType:'Cord Blood', edd:'2026-12-14', hospital:'Danat Al Emarat Hospital', source:'Website', assignee:'Sara Al Hosani', priority:'High', created:'10 Nov 2026, 09:40', upd:'26 Nov 2026, 10:30', phone:'+971 55 ••• 2917', email:'ameena.almarar@example.com'},
  {id:'salma', mrn:'MRN-203878', lid:'LD-26-0349', name:'Salma Al Kindi', score:83, status:'Converted', subStatus:'Enrolled', banking:'Private', leadType:'Cord Blood', edd:'2026-12-11', hospital:'Corniche Hospital', source:'DRO', assignee:'Khalid Al Marri', priority:'Medium', created:'04 Nov 2026, 13:20', upd:'23 Nov 2026, 10:30', phone:'+971 58 ••• 6054', email:'salma.alkindi@example.com'},
  {id:'nouf', mrn:'MRN-203740', lid:'LD-26-0338', name:'Nouf Al Jaberi', score:78, status:'Converted', subStatus:'Enrolled', banking:'Private', leadType:'Cord Blood', edd:'2026-12-06', hospital:'NMC Royal Hospital – MBZ City', source:'Instagram', assignee:'Saif Al Nuaimi', priority:'Medium', created:'26 Oct 2026, 16:15', upd:'10 Nov 2026, 10:30', phone:'+971 50 ••• 3386', email:'nouf.aljaberi@example.com'}
];
// Sample Emirates IDs for leads that don't have one written in above.
BASE.forEach(function (l, i) {
  if (l.emiratesId || l.status === 'Invalid') return;
  l.emiratesId = '784-' + (1988 + (i * 5) % 11) + '-' + String(1284603 + i * 517391).slice(0, 7) + '-' + (i * 3 + 1) % 10;
});
var BYID = {}; BASE.forEach(function (l) { BYID[l.id] = l; });
seedEnrollments(BYID);
// Fields the Update Lead form can change. Lead type, Emirates ID and source are read-only.
var FIELDS = ['banking','hospital','edd','status','subStatus','priority','assignee'];
var E_FIELDS = ['status','banking','hospital','edd','assignee'];
var E_LBL = { status: 'Enrollment status', banking: 'Banking type', hospital: 'Hospital', edd: 'EDD', assignee: 'Assignee' };
var LBL = {leadType:'Lead type', emiratesId:'Emirates ID', banking:'Banking', hospital:'Hospital', edd:'EDD', source:'Source', status:'Lead status', subStatus:'Lead sub-status', priority:'Priority', assignee:'Assignee'};
var SUBS = {
  'New': ['Enquiry','Counselling booked','Counselling done'],
  'Follow-up': ['Ready to enroll','Asked to call back later','Patient unreachable','Needs time to decide'],
  'Invalid': ['Duplicate lead','Wrong number','Test lead'],
  'Denied': ['Chose another bank','Cost concerns','Family decision','Not interested'],
  'Converted': ['Enrollment pending','Enrolled']
};
var PLANS = [
  {id:'bronze', name:'Bronze', price:6500},
  {id:'silver', name:'Silver', price:9500},
  {id:'gold', name:'Gold', price:13500}
];
var ADDONS = [
  {id:'cells', name:'Cord cells', price:2500},
  {id:'tissue', name:'Cord tissue', price:3500},
  {id:'placenta', name:'Placenta tissue', price:4000},
  {id:'ext', name:'Extended storage', price:2000}
];
var VAT = 0.05;
var CHANS = [['sms','SMS'],['wa','WhatsApp'],['email','Email']];
var CLS = {'New':'s-new','Follow-up':'s-fu','Converted':'p-con','Denied':'p-inv','Invalid':'p-inv'};
var PRIO = {'High':'#0E7490','Medium':'#7CC9DC','Low':'#D1D5DB'};
var OPEN = {'New':1,'Follow-up':1,'Converted':1};
var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var TODAY = new Date(2026, 11, 16);
var HOSPITALS = ['Danat Al Emarat Hospital','Corniche Hospital','Kanad Hospital','NMC Royal Hospital – Abu Dhabi','NMC Royal Hospital – Khalifa City','NMC Royal Hospital – MBZ City','NMC Specialty Hospital – Abu Dhabi','NMC Specialty Hospital – Al Ain'];
var SOURCES = ['Website','DRO','Telesales','WhatsApp','Facebook','Instagram','Hospital Database'];
var AGENTS = ['Maryam Al Blooshi','Khalid Al Marri','Saif Al Nuaimi','Sara Al Hosani'];
// Placeholder lead score for a newly created lead until the real scoring model is confirmed.
function newScore(d) { var s = 40, days = d.edd ? daysTo(d.edd) : null; if (days !== null && days >= 0 && days <= 90) s += 20; if (d.email) s += 8; if (d.hospital) s += 10; if (d.banking === 'Private') s += 10; if (d.priority === 'High') s += 8; return Math.min(s, 99); }
// Left nav, in order: [screen, label, icon, screens it is active for]
var CBO_NAV = [
  ['calls', 'Call Logs', 'phone', ['calls', 'call']],
  ['leads', 'Leads', 'users', ['leads', 'detail']],
  ['enrollments', 'Enrollments', 'database', ['enrollments', 'enrollment']],
  ['tasks', 'Tasks', 'task', ['tasks']],
  ['contacts', 'Contacts', 'contact', ['contacts']],
  ['bulk', 'Bulk Upload', 'upload', ['bulk']]
];
var WORKSPACES = [
  { id: 'cbo', name: 'Cord Blood Operations', icon: 'grid', bg: '#E6F7FB', fg: '#0E7490' },
  { id: 'bd', name: 'Business Development', icon: 'briefcase', bg: '#EEF2FF', fg: '#4338CA' },
  { id: 'admin', name: 'Admin - Self Sufficiency', icon: 'shield', bg: '#ECFDF5', fg: '#047857' }
];
function uniq(arr) { return arr.filter(function (x, i) { return x && arr.indexOf(x) === i; }).sort(); }
// f: applied filters {key: [values]}; get(l, key) reads the comparable value from a row.
function passAll(f, get) { return function (l) { return Object.keys(f).every(function (k) { var v = f[k] || []; return !v.length || v.indexOf(get(l, k)) >= 0; }); }; }
// Slice rows for the current page; returns the page rows and a pager the template renders.
function paginate(rows, page, size, set) {
  var total = rows.length, pages = Math.max(1, Math.ceil(total / size)), p = Math.min(Math.max(1, page), pages);
  var nums = [];
  for (var i = 1; i <= pages; i++) { if (i === 1 || i === pages || Math.abs(i - p) <= 1) nums.push(i); else if (nums[nums.length - 1] !== '…') nums.push('…'); }
  return { rows: rows.slice((p - 1) * size, p * size), pager: {
    total: total, page: p, pages: pages, size: size, from: total ? (p - 1) * size + 1 : 0, to: Math.min(p * size, total),
    nums: nums, go: function (n) { set({ page: n }); }, setSize: function (n) { set({ page: 1, size: n }); } } };
}
// Download rows as a CSV report. share: open the phone's share menu instead, where there is one.
function downloadCsv(name, cols, rows, share) {
  var esc = function (v) { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  var csv = [cols.map(function (c) { return esc(c[0]); }).join(',')].concat(rows.map(function (r) { return cols.map(function (c) { return esc(r[c[1]]); }).join(','); })).join('\n');
  var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), file = new File([blob], name + '.csv', { type: 'text/csv' });
  if (share && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: name }).catch(function () {}); return; }
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name + '-' + new Date().toISOString().slice(0, 10) + '.csv';
  document.body.appendChild(a); a.click(); a.remove();
}
function cnt(f) { return Object.keys(f || {}).filter(function (k) { return (f[k] || []).length; }).length; }
function pdate(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function daysTo(iso) { return iso ? Math.round((pdate(iso) - TODAY) / 86400000) : null; }
function dd(n) { return ('0' + n).slice(-2); }
function fmt(iso) { if (!iso) return '—'; var d = pdate(iso); return dd(d.getDate()) + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
function fmtS(iso) { if (!iso) return '—'; var d = pdate(iso); return dd(d.getDate()) + ' ' + MON[d.getMonth()] + '’' + String(d.getFullYear()).slice(2); }
function stamp(s) { var a = s.split(', '), p = a[0].split(' '), t = a[1].split(':'), h = +t[0]; return { d: p[0] + ' ' + p[1] + '’' + p[2].slice(2), t: dd(((h + 11) % 12) + 1) + ':' + t[1] + (h < 12 ? ' AM' : ' PM') }; }
// "Today" is fixed for the prototype, so new records and history use it with the current time.
var TODAY_D = dd(TODAY.getDate()) + ' ' + MON[TODAY.getMonth()] + ' ' + TODAY.getFullYear();
function nowS() { var n = new Date(); return TODAY_D + ', ' + dd(n.getHours()) + ':' + dd(n.getMinutes()); }
function nowStamp() { return stamp(nowS()); }
function snake(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); }
function aed(n) { return 'AED ' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function isSoon(l) { var d = daysTo(l.edd); return !!(OPEN[l.status] && d !== null && d >= 0 && d < 21); }
// Banking follows the booked plan, since that is what was paid for.
function isPubPlan(l) { return /^Public/.test(l.plan || ''); }
// The lead ends when the patient agrees to go ahead with the collection. From then on it can be enrolled.
// Services, payment, consent and sample belong to the enrollment.
function canEnroll(l) { return l.status === 'Converted' || l.subStatus === 'Ready to enroll'; }
function decorate(l) {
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
function initials(n) { return n.split(' ').map(function (p) { return p[0]; }).filter(function (c, i, a) { return i === 0 || i === a.length - 1; }).join(''); }
function decorateEnr(e) {
  var days = daysTo(e.edd), l = BYID[e.leadId], waiting = E_STATUS.indexOf(e.status) < 4, pub = isPubPlan(e), paid = e.payment === 'Done';
  var tags = [];
  if (e.collection === 'Missed') tags.push({ label: 'Missed collection', cls: 'tg-mis' });
  if (e.cert === 'Issued') tags.push({ label: 'Certificate issued', cls: 'tg-cert' });
  return Object.assign({}, e, { dispatches: (e.dispatches || []).map(function (x) { var s = stamp(x.at); return Object.assign({ atD: s.d + ' · ' + s.t }, x); }), cls: E_CLS[e.status], lid: l.lid, leadName: l.name, mrnD: e.mrn || 'MRN pending', planD: e.plan || 'Not booked', settled: pub || paid, amtD: aed(e.amt || 0), tags: tags, ini: initials(e.assignee),
    payLabel: paid ? 'Paid' : (pub ? 'Not required' : (e.plan ? 'Link sent' : 'Not booked')), payCls: paid ? 'p-con' : (!pub && e.plan ? 'p-fu' : 'p-inv'), eddD: fmt(e.edd), dobD: fmt(e.dob), createdD: e.created.split(',')[0],
    soon: waiting && days !== null && days >= 0 && days < 21, soonLabel: days === 0 ? 'today' : 'in ' + days + 'd' });
}
function dispatchNote(x) { return x.kits.join(', ') + ' handed to ' + x.driver; }
function enrHistory(e) {
  var c = stamp(e.created), u = stamp(e.upd), l = BYID[e.leadId], out = [];
  if (E_STATUS.indexOf(e.status) > 1) out.push({ d: u.d, t: u.t, fl: 'Enrollment status', fv: e.status, rm: 'No Remarks', by: e.assignee });
  (e.dispatches || []).forEach(function (x) { var s = stamp(x.at); out.push({ d: s.d, t: s.t, ti: 'Kit Dispatched', rm: dispatchNote(x), by: e.assignee }); });
  if (e.payment === 'Done') { var p = stamp(e.bkDate + ', 11:20'); out.push({ d: p.d, t: p.t, ti: 'Payment Received', rm: e.plan + ' · ' + aed(e.amt), by: 'System' }); }
  if (e.plan) { var b = stamp(e.bkDate + ', 10:45'); out.push({ d: b.d, t: b.t, ti: 'Services Booked', rm: e.plan + ' · ' + aed(e.amt), by: e.assignee }); }
  out.push({ d: c.d, t: c.t, ti: 'Enrollment Created', rm: 'From lead ' + l.lid + '. Status: Payment pending', by: e.by || e.assignee });
  return out;
}
function isClosed(l) { return l.status === 'Denied' || l.status === 'Invalid'; }
function history(l) {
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
function initBk(l, step, preset) {
  return { open: true, step: step === 'plan' ? 'bank' : (step || 'bank'), banking: l.banking === 'Public' ? 'Public' : 'Private', plan: preset ? 'silver' : '',
    addons: preset ? { tissue: true } : {}, ch: { sms: true, wa: true, email: true } };
}
// Transactions of a decorated enrollment. Empty until services are booked. Also used on call details.
function enrTx(e) {
  var pub = isPubPlan(e), paid = e.payment === 'Done';
  return e.plan ? [{ ref: 'TXN-' + e.id.slice(4), date: e.bkDate || '—', desc: 'Cord blood banking · ' + e.plan, amt: e.amtD, status: paid ? 'Paid' : (pub ? 'No charge' : 'Link sent'), cls: paid ? 'p-con' : (pub ? 'p-inv' : 'p-fu') }] : [];
}
// Search fields of the two lists on phones and tablets: [name, value, placeholder]. Desktop searches the text in `all`.
var L_SEARCH = { all: function (l) { return [l.name, l.phone, l.hospital, l.lid].join(' '); }, fields: [['Name', function (l) { return l.name; }], ['Phone', function (l) { return l.phone; }, 'e.g. 3871'], ['Hospital', function (l) { return l.hospital; }], ['Lead ID', function (l) { return l.lid; }, 'e.g. LD-26-0398']] };
var N_SEARCH = { all: function (e) { return [e.name, e.mrn, e.id].join(' '); }, fields: [['Name', function (e) { return e.name; }], ['Enrollment ID', function (e) { return e.id; }, 'e.g. ENR-26-0412'], ['MRN', function (e) { return e.mrn; }, 'e.g. MRN-204118'], ['Lead ID', function (e) { return e.lid; }, 'e.g. LD-26-0367']] };
var NEWEST = { key: 'created', dir: -1 };
var madeOn = function (r) { return new Date(r.created.replace(',', '')); };
// x: { q, field, range, sort } of a list. Field, date and sort only exist on small screens.
function findIn(rows, S, x, small) {
  var q = (x.q || '').trim().toLowerCase(), get = small ? S.fields[x.field || 0][1] : S.all;
  return rows.filter(function (r) { return (!q || String(get(r) || '').toLowerCase().indexOf(q) >= 0) && (!small || inRange(madeOn(r), x.range || 'all')); });
}
function sortBy(rows, s) {
  if (!s) return rows;
  var get = function (r) { return s.key === 'created' ? +madeOn(r) : r[s.key]; };
  return rows.slice().sort(function (a, b) { var x = get(a), y = get(b); if (x == null || x === '') return 1; if (y == null || y === '') return -1; return (x > y ? 1 : x < y ? -1 : 0) * s.dir; });
}
class Component extends DCLogic {
  eff(id) { var ov = (this.state && this.state.ov) || {}; return Object.assign({ emiratesId: '' }, BYID[id], ov[id]); }
  draftOf(id) {
    var st = this.state || {};
    if (st.draftFor === id && st.draft) return st.draft;
    var l = this.eff(id), d = {}; FIELDS.forEach(function (k) { d[k] = l[k] || ''; }); return d;
  }
  renderVals() {
    var self = this, st = this.state || {};
    var screen = st.screen || this.props.startScreen || 'leads';
    var leadId = st.leadId || this.props.startLead || 'ananya';
    if (!BYID[leadId]) leadId = 'ananya';
    var all = BASE.map(function (l) { return decorate(self.eff(l.id)); });
    var lf = st.lf || {}, LMAP = { agent: 'assignee' };
    var small = window.matchMedia('(max-width: 1023px)').matches, lx = st.lx || {}, ex = st.ex || {};
    var setX = function (k, pk) { return function (p) { var o = {}; o[k] = Object.assign({}, st[k], p); o[pk] = Object.assign({}, st[pk], { page: 1 }); self.setState(o); }; }, setLx = setX('lx', 'lp'), setEx = setX('ex', 'ep');
    var allL = findIn(all.filter(passAll(lf, function (l, k) { return l[LMAP[k] || k]; })), L_SEARCH, lx, small);
    var open = function (id) { return function () { self.setState({ screen: 'detail', leadId: id, tab: 'details', saved: false, draft: null, draftFor: null, bk: { open: false }, ce: false, ceSeen: true, upl: [] }); }; };
    var openEnr = function (id) { return function () { self.setState({ screen: 'enrollment', enrSel: id, etab: 'details', dsp: false, edraft: null, esaved: false, bk: { open: false }, ce: false, ceSeen: true, upl: [] }); }; };
    var on = function (b) { return b ? 'on' : ''; };

    // Leads list
    var status = st.status || 'All', rf = st.rf || 'All', q = st.quick || {};
    var passQ = function (l) { return (!q.edd || l.soon) && (!q.enr || l.enrPending); };
    var passS = function (l) { return status === 'All' || l.status === status; };
    var passR = function (l) { return small || status === 'All' || rf === 'All' || l.subStatus === rf; };
    var rowsQ = allL.filter(passQ), rowsS = allL.filter(function (l) { return passS(l) && passR(l); });
    var rows = allL.filter(function (l) { return passQ(l) && passS(l) && passR(l); }).map(function (l) { var tg = []; if (l.enrPending) tg.push({ label: 'Enrollment pending', cls: 'tg-flag' }); return Object.assign({}, l, { open: open(l.id), tags: tg, hasTags: tg.length > 0 }); });
    var toggle = function (k) { return function () { var n = Object.assign({}, q); n[k] = !n[k]; self.setState({ quick: n , lp: Object.assign({}, st.lp, { page: 1 }) }); }; };
    var statusChips = ['All','New','Follow-up','Converted','Denied','Invalid'].map(function (s) {
      return { label: s, on: status === s, cls: on(status === s), count: s === 'All' ? rowsQ.length : rowsQ.filter(function (l) { return l.status === s; }).length, pick: function () { self.setState({ status: s, rf: 'All' , lp: Object.assign({}, st.lp, { page: 1 }) }); } };
    });
    var inStatus = rowsQ.filter(function (l) { return l.status === status; });
    var subChips = status === 'All' ? [] : ['All'].concat(SUBS[status]).map(function (r) {
      return { label: r, on: rf === r, cls: on(rf === r), count: r === 'All' ? inStatus.length : inStatus.filter(function (l) { return l.subStatus === r; }).length, pick: function () { self.setState({ rf: r , lp: Object.assign({}, st.lp, { page: 1 }) }); } };
    });

    // Lead detail
    var cur = this.eff(leadId), ld = decorate(cur), d = this.draftOf(leadId), h = {}, c = {};
    FIELDS.forEach(function (k) {
      h[k] = function (e) { var n = Object.assign({}, self.draftOf(leadId)); n[k] = e.target.value; if (k === 'status') n.subStatus = ''; self.setState({ draft: n, draftFor: leadId, saved: false }); };
      c[k] = function () { var n = Object.assign({}, self.draftOf(leadId)); n[k] = ''; self.setState({ draft: n, draftFor: leadId, saved: false }); };
    });
    // Attachments picked in an update panel (st.upl) are kept on the record (st.atts) when it is saved.
    var addAtts = function (id, files) {
      var a = Object.assign({}, st.atts), s = nowStamp();
      a[id] = files.map(function (f) { return Object.assign({ on: s.d }, f); }).concat(a[id] || []);
      return a;
    };
    var saveLead = function () {
      var nd = Object.assign({}, self.draftOf(leadId)), before = self.eff(leadId), ch = [];
      FIELDS.forEach(function (k) { if ((nd[k] || '') !== (before[k] || '')) ch.push(LBL[k] + ': ' + (before[k] || '—') + ' → ' + (nd[k] || '—')); });
      var files = st.upl || [];
      if (!ch.length && !files.length) { self.setState({ saved: true }); return; }
      if (files.length) ch.push('Attachment added: ' + files.map(function (f) { return f.name; }).join(', '));
      var ov = Object.assign({}, st.ov), hx = Object.assign({}, st.hx), s = nowStamp();
      ov[leadId] = Object.assign({}, ov[leadId], nd);
      hx[leadId] = [{ d: s.d, t: s.t, fl: 'Updated', fv: ch.join(', '), rm: 'No Remarks', by: 'You' }].concat(hx[leadId] || []);
      self.setState({ ov: ov, hx: hx, saved: true, draft: null, draftFor: null, upl: [], atts: addAtts(leadId, files) });
    };
    var hist = ((st.hx || {})[leadId] || []).concat(history(BYID[leadId])).map(function (e, i) { return Object.assign({ ti: '', fl: '', fv: '' }, e, { top: i === 0 ? 'top' : '' }); });
    var tab = st.tab || 'details';
    var TABS = [['details','Lead Details'],['assoc','Associated Leads'],['comms','Communication History'],['tasks','Associated Tasks'],['act','Activity History']];
    var dTabs = TABS.map(function (t) { return { label: t[1], on: tab === t[0], cls: on(tab === t[0]), pick: function () { self.setState({ tab: t[0] }); } }; });
    var EMPTY = { assoc: 'associated leads', comms: 'communication history', tasks: 'associated tasks' };
    // Enrollments
    var effE = function (e) { return Object.assign({}, e, (st.eov || {})[e.id]); };
    var enrAll = ENR.map(function (e) { return decorateEnr(effE(e)); });
    var ev = st.ev || 'All', eq = st.eq || {}, ef = st.ef || {};
    var enrolled = findIn(enrAll.filter(passAll(ef, function (e, k) { return e[k]; })), N_SEARCH, ex, small);
    var EQ = [['edd','EDD < 21 days','edd', function (e) { return e.soon; }], ['missed','Missed collection','missed', function (e) { return e.collection === 'Missed'; }], ['cert','Certificate issued','cert', function (e) { return e.cert === 'Issued'; }]];
    var passEQ = function (e) { return EQ.every(function (x) { return !eq[x[0]] || x[3](e); }); };
    var passEV = function (e) { return ev === 'All' || e.status === ev; };
    var enrQ = enrolled.filter(passEQ), enrV = enrolled.filter(passEV);
    var eTabs = ['All'].concat(E_STATUS).map(function (s) { return { label: s, on: ev === s, cls: on(ev === s), count: s === 'All' ? enrQ.length : enrQ.filter(function (e) { return e.status === s; }).length, pick: function () { self.setState({ ev: s, ep: Object.assign({}, st.ep, { page: 1 }) }); } }; });
    var eChips = EQ.map(function (x) { return { label: x[1], icon: x[2], on: !!eq[x[0]], cls: on(eq[x[0]]), count: enrV.filter(x[3]).length, pick: function () { var n = Object.assign({}, eq); n[x[0]] = !n[x[0]]; self.setState({ eq: n , ep: Object.assign({}, st.ep, { page: 1 }) }); } }; });
    var eRows = enrolled.filter(function (e) { return passEQ(e) && passEV(e); }).map(function (e) { return Object.assign({}, e, { open: openEnr(e.id), openLead: open(e.leadId) }); });

    // Enrollment details
    var selId = st.enrSel || this.props.startEnr, sel = enrAll.filter(function (e) { return e.id === selId; })[0] || enrAll[0];
    var ed = st.edraft || E_FIELDS.reduce(function (m, k) { m[k] = sel[k] || ''; return m; }, {});
    // Changes the open enrollment, optionally with a new status, and writes one history entry.
    var logEnr = function (patch, status, entry, more) {
      var eov = Object.assign({}, st.eov), ehx = Object.assign({}, st.ehx), s = nowStamp();
      eov[sel.id] = Object.assign({}, eov[sel.id], patch, status ? { status: status, reached: status } : null);
      ehx[sel.id] = [Object.assign({ d: s.d, t: s.t, by: 'You' }, entry)].concat(ehx[sel.id] || []);
      self.setState(Object.assign({ eov: eov, ehx: ehx, edraft: null, esaved: false }, more));
    };
    // Book services
    var B = st.bk !== undefined ? st.bk : (screen === 'enrollment' && ['plan', 'summary', 'done'].indexOf(this.props.startModal) >= 0 ? initBk(sel, this.props.startModal, true) : { open: false });
    var setB = function (p) { self.setState({ bk: Object.assign({}, B, p) }); };
    var isPriv = B.banking !== 'Public';
    var plan = PLANS.filter(function (p) { return p.id === B.plan; })[0];
    var adds = ADDONS.filter(function (a) { return (B.addons || {})[a.id]; });
    var steps = isPriv ? [['bank','Banking & plan'],['addons','Add-ons'],['summary','Review']] : [['bank','Banking type'],['summary','Review']];
    var idx = B.step === 'done' ? steps.length : steps.map(function (x) { return x[0]; }).indexOf(B.step);
    var lines = isPriv
      ? (plan ? [{ label: plan.name + ' plan', amt: aed(plan.price) }] : []).concat(adds.map(function (a) { return { label: a.name, amt: aed(a.price) }; }))
      : [{ label: 'Public banking plan', amt: aed(0) }];
    var sub = isPriv ? (plan ? plan.price : 0) + adds.reduce(function (t, a) { return t + a.price; }, 0) : 0;
    var vat = Math.round(sub * VAT), total = sub + vat;
    var chOn = B.ch || {}, chNames = CHANS.filter(function (x) { return chOn[x[0]]; }).map(function (x) { return x[1]; });
    var planLabel = isPriv ? (plan ? plan.name : '') + (adds.length ? ' + ' + adds.map(function (a) { return a.name; }).join(' + ') : '') : 'Public (AED 0)';
    var ref = 'BK-' + sel.id.slice(4);
    // Private banking waits for the payment. Public banking has none, so it goes straight to consent.
    var commit = function () {
      logEnr({ banking: B.banking, plan: planLabel, amt: total, bkRef: ref, bkDate: TODAY_D, payment: isPriv ? 'Pending' : 'None' }, isPriv ? null : 'Consent pending',
        { ti: 'Services Booked', rm: planLabel + ' · ' + aed(total) + (isPriv ? '. Payment link sent via ' + chNames.join(', ') : '. No payment needed') }, { bk: Object.assign({}, B, { step: 'done' }) });
    };
    var nextStep = function () {
      if (B.step === 'bank') return setB({ step: isPriv ? 'addons' : 'summary' });
      if (B.step === 'addons') return setB({ step: 'summary' });
      if (B.step === 'summary') return commit();
      setB({ open: false });
    };
    var backStep = function () { setB({ step: B.step === 'summary' && isPriv ? 'addons' : 'bank' }); };
    var bk = {
      open: !!B.open, close: function () { setB({ open: false }); }, showSteps: B.step !== 'done',
      steps: steps.map(function (x, i) { return { n: i + 1, label: x[1], cls: i < idx ? 'done' : (i === idx ? 'cur' : ''), more: i < steps.length - 1 }; }),
      sBank: B.step === 'bank', sAdd: B.step === 'addons', sSum: B.step === 'summary', sDone: B.step === 'done',
      isPriv: isPriv, isPub: !isPriv, privCls: isPriv ? 'rc on' : 'rc', pubCls: !isPriv ? 'rc on' : 'rc',
      p: sel, prefPriv: sel.banking === 'Private', prefPub: sel.banking === 'Public',
      pickPriv: function () { setB({ banking: 'Private' }); }, pickPub: function () { setB({ banking: 'Public' }); },
      plans: PLANS.map(function (p) { return Object.assign({}, p, { priceD: aed(p.price), on: B.plan === p.id, cls: B.plan === p.id ? 'rc on' : 'rc', pick: function () { setB({ plan: p.id }); } }); }),
      addons: ADDONS.map(function (a) { var o = !!(B.addons || {})[a.id]; return Object.assign({}, a, { priceD: aed(a.price), on: o, cls: o ? 'rc on' : 'rc', toggle: function () { var n = Object.assign({}, B.addons); n[a.id] = !n[a.id]; setB({ addons: n }); } }); }),
      lines: lines, subD: aed(sub), vatD: aed(vat), totalD: aed(total), bankLabel: isPriv ? 'Private banking' : 'Public banking', planLabel: planLabel, ref: ref,
      chans: CHANS.map(function (x) { var o = !!chOn[x[0]]; return { label: x[1], on: o, cls: on(o), toggle: function () { var n = Object.assign({}, chOn); n[x[0]] = !n[x[0]]; setB({ ch: n }); } }; }),
      canBack: B.step === 'addons' || B.step === 'summary', back: backStep, next: nextStep,
      canCopy: B.step === 'done' && isPriv, copyLabel: B.copied ? 'Link copied' : 'Copy payment link', copy: function () { setB({ copied: true }); },
      showTotal: isPriv && B.step === 'addons',
      cta: B.step === 'summary' ? (isPriv ? 'Send payment link' : 'Confirm booking') : (B.step === 'done' ? 'Done' : 'Continue'),
      ctaDisabled: (B.step === 'bank' && isPriv && !plan) || (B.step === 'summary' && isPriv && !chNames.length),
      doneTitle: isPriv ? 'Payment link sent' : 'Collection booked',
      amtLabel: isPriv ? 'Amount due' : 'Amount', sentLabel: isPriv ? 'Link sent via' : 'Payment', sentTo: isPriv ? chNames.join(', ') : 'Not required',
      statusLabel: isPriv ? 'Payment pending' : 'Consent pending',
      nextSteps: (isPriv
        ? ['The patient pays using the link.', 'Once payment is done, the enrollment moves to Consent pending.', 'Get the consent signed, then dispatch the kit.']
        : ['The enrollment has moved to Consent pending.', 'Get the consent signed, then dispatch the kit.']).map(function (t) { return { t: t }; })
    };

    // Payment is normally confirmed by the payment gateway. This lets staff record it by hand.
    var markPaid = function () {
      logEnr({ payment: 'Done' }, 'Consent pending', { ti: 'Payment Received', rm: sel.plan + ' · ' + sel.amtD });
      say('Payment recorded. The enrollment is now Consent pending');
    };
    var parts = (sel.plan || '').split(' + '), ePub = isPubPlan(sel);
    var svc = { has: !!sel.plan, ref: sel.bkRef || 'BK-' + sel.id.slice(4), bookedOn: sel.bkDate || '—', bank: ePub ? 'Public' : 'Private', planName: ePub ? 'Public (AED 0)' : parts[0],
      addons: ePub ? '—' : (parts.slice(1).join(', ') || 'None'), total: sel.amtD, payLabel: sel.payLabel, payCls: sel.payCls, unpaid: sel.payment === 'Pending', markPaid: markPaid,
      book: function () { self.setState({ bk: initBk(sel, 'bank', false) }); }, resend: function () { say('Payment link sent again to ' + sel.name); } };

    var saveEnr = function () {
      var ch = E_FIELDS.filter(function (k) { return ed[k] !== (sel[k] || ''); }).map(function (k) { return E_LBL[k] + ': ' + (sel[k] || '—') + ' → ' + (ed[k] || '—'); }), files = st.upl || [];
      if (!ch.length && !files.length) { self.setState({ esaved: true }); return; }
      if (files.length) ch.push('Attachment added: ' + files.map(function (f) { return f.name; }).join(', '));
      var eov = Object.assign({}, st.eov), ehx = Object.assign({}, st.ehx), s = nowStamp();
      eov[sel.id] = Object.assign({}, eov[sel.id], ed, { reached: ed.status === 'Refund processed' ? sel.reached : ed.status, refundOn: ed.status !== 'Refund processed' ? '' : (sel.refundOn || TODAY_D) });
      ehx[sel.id] = [{ d: s.d, t: s.t, fl: 'Updated', fv: ch.join(', '), rm: 'No Remarks', by: 'You' }].concat(ehx[sel.id] || []);
      self.setState({ eov: eov, ehx: ehx, edraft: null, esaved: true, upl: [], atts: addAtts(sel.id, files) });
    };
    var top = function (e, i) { return Object.assign({ ti: '', fl: '', fv: '' }, e, { top: i === 0 ? 'top' : '' }); };
    var saveDispatch = function (x) {
      var eov = Object.assign({}, st.eov), ehx = Object.assign({}, st.ehx), s = nowStamp(), row = { kits: x.kits, driver: x.driver, at: fmt(x.date) + ', ' + x.time }, h = stamp(row.at);
      eov[sel.id] = Object.assign({}, eov[sel.id], { dispatches: [row].concat(sel.dispatches) });
      ehx[sel.id] = [{ d: s.d, t: s.t, ti: 'Kit Dispatched', rm: dispatchNote(row) + ' on ' + h.d + ', ' + h.t, by: 'You' }].concat(ehx[sel.id] || []);
      self.setState({ eov: eov, ehx: ehx, dsp: false });
      say('Dispatch saved for ' + sel.name);
    };
    var eTx = enrTx(sel);
    if (sel.status === 'Refund processed' && !ePub) eTx.unshift({ ref: 'RFD-' + sel.id.slice(4), date: sel.refundOn, desc: 'Refund · ' + sel.plan, amt: '- ' + sel.amtD, status: 'Refunded', cls: 'p-inv' });
    var clock = nowS().slice(-5), DSP = { open: !!st.dsp, show: function () { self.setState({ dsp: true }); }, close: function () { self.setState({ dsp: false }); }, save: saveDispatch,
      now: { date: TODAY.getFullYear() + '-' + dd(TODAY.getMonth() + 1) + '-' + dd(TODAY.getDate()), time: clock },
      usedKits: enrAll.reduce(function (a, e) { return e.dispatches.reduce(function (b, x) { return b.concat(x.kits); }, a); }, []) };
    var ENRV = { svc: svc, statuses: sel.settled ? E_STATUS.slice(1) : E_STATUS.slice(0, 1), dsp: DSP, e: sel, txs: eTx, tab: st.etab || 'details', setTab: function (t) { self.setState({ etab: t }); }, path: enrPath(sel), history: ((st.ehx || {})[sel.id] || []).concat(enrHistory(ENR.filter(function (e) { return e.id === sel.id; })[0])).map(top),
      d: ed, set: function (k, val) { var n = Object.assign({}, ed); n[k] = val; self.setState({ edraft: n, esaved: false }); }, save: saveEnr, saved: !!st.esaved,
      openLead: open(sel.leadId), back: function () { self.setState({ screen: 'enrollments' }); }, hospitals: HOSPITALS, assignees: AGENTS };

    // Create enrollment, from a lead
    var createEnr = function (x) {
      var id = nextEnrId(), at = nowS(), s = stamp(at), ov = Object.assign({}, st.ov), hx = Object.assign({}, st.hx);
      ENR.unshift(Object.assign({}, x, { id: id, leadId: leadId, phone: cur.phone, mrn: cur.mrn || '', plan: '', amt: 0, payment: '', status: 'Payment pending', reached: 'Payment pending', created: at, upd: at, by: 'You' }));
      ov[leadId] = Object.assign({}, ov[leadId], { status: 'Converted', subStatus: 'Enrolled' });
      hx[leadId] = [{ d: s.d, t: s.t, ti: 'Enrollment Created', rm: id, by: 'You' }].concat(hx[leadId] || []);
      openEnr(id)();
      self.setState({ ov: ov, hx: hx, draft: null, draftFor: null });
      say('Enrollment ' + id + ' created for ' + x.name);
    };
    var say = function (msg) { self.setState({ toast: { msg: msg } }); clearTimeout(self._tt); self._tt = setTimeout(function () { self.setState({ toast: null }); }, 3000); };

    var ws = st.ws || this.props.startWs || 'cbo', isCbo = ws === 'cbo';
    var startMod = this.props.startMod === 'activity' ? 'visits' : this.props.startMod;
    var bdMod = st.bdMod || (['leads', 'deals', 'contacts', 'visits', 'tasks', 'referral'].indexOf(startMod) >= 0 ? startMod : 'accounts');
    var bdRec0 = st.bdRec !== undefined ? st.bdRec : (bdMod === 'accounts' && this.props.startAccount) || (bdMod === 'deals' && this.props.startDeal) || (bdMod === 'contacts' && this.props.startContact) || ''; // open record
    var opts = function (rows, k) { return uniq(rows.map(function (l) { return l[k]; })); };
    var subAll = [].concat.apply([], Object.keys(SUBS).map(function (k) { return SUBS[k]; }));
    var leadFilterFields = [
      { key: 'agent', label: 'Agent', options: opts(all, 'assignee') },
      { key: 'leadType', label: 'Lead type', options: ['Cord Blood'], locked: 'Cord Blood' },
      { key: 'status', label: 'Status', options: Object.keys(SUBS) },
      { key: 'subStatus', label: 'Sub-status', options: (lf.status && lf.status.length ? [].concat.apply([], lf.status.map(function (s) { return SUBS[s]; })) : subAll) },
      { key: 'banking', label: 'Banking type', options: ['Private', 'Public'] },
      { key: 'hospital', label: 'Hospital', options: opts(all, 'hospital') },
      { key: 'source', label: 'Source', options: SOURCES },
      { key: 'priority', label: 'Priority', options: ['High', 'Medium', 'Low'] }
    ];
    var enrFilterFields = [
      { key: 'assignee', label: 'Assignee', options: opts(enrAll, 'assignee') },
      { key: 'banking', label: 'Banking type', options: ['Private', 'Public'] },
      { key: 'plan', label: 'Plan', options: opts(enrAll, 'plan') },
      { key: 'status', label: 'Enrollment status', options: E_STATUS },
      { key: 'hospital', label: 'Hospital', options: opts(enrAll, 'hospital') }
    ];
    var Q = [['edd','EDD < 21 days','edd', function (l) { return l.soon; }], ['enr','Enrollment pending','userplus', function (l) { return l.enrPending; }]];
    var lChips = Q.map(function (x) { return { label: x[1], icon: x[2], on: !!q[x[0]], cls: on(q[x[0]]), count: rowsS.filter(x[3]).length, pick: toggle(x[0]) }; });

    var pgSet = function (k) { return function (p) { var n = Object.assign({ page: 1, size: 10 }, st[k], p); var o = {}; o[k] = n; self.setState(o); }; };
    var lp = Object.assign({ page: 1, size: 10 }, st.lp), ep = Object.assign({ page: 1, size: 10 }, st.ep);
    var lPg = paginate(rows, lp.page, lp.size, pgSet('lp')), ePg = paginate(eRows, ep.page, ep.size, pgSet('ep'));
    var leadReport = function (share) { downloadCsv('leads-report', [['Lead ID','lid'],['Name','name'],['Phone','phone'],['Lead score','score'],['Banking type','banking'],['Lead type','leadType'],['Hospital','hospital'],['EDD','eddD'],['Assigned to','assignee'],['Source','source'],['Priority','priority'],['Created at','created'],['Sub-status','subStatus'],['Status','status']], rows, share === true); };
    var enrReport = function (share) { downloadCsv('enrollments-report', [['Enrollment ID','id'],['Name','name'],['MRN','mrnD'],['Linked lead','lid'],['EDD','eddD'],['Hospital','hospital'],['Banking type','banking'],['Plan','planD'],['Assigned to','assignee'],['Enrolled on','createdD'],['Payment','payLabel'],['Enrollment status','status']], eRows, share === true); };

    // Create lead
    var addLead = function (d) {
      var num = BASE.reduce(function (m, l) { return Math.max(m, +l.lid.slice(6)); }, 0) + 1, lid = 'LD-26-' + ('000' + num).slice(-4), id = 'n' + num;
      var sub = d.subStatus, made = nowS();
      var dg = d.digits, ph = maskPhone(d.code, dg);
      var l = { id: id, lid: lid, name: d.name.trim(), score: newScore(d), status: d.status, subStatus: sub, banking: d.banking, leadType: 'Cord Blood', edd: d.edd, hospital: d.hospital,
        source: d.source, assignee: d.assignee || 'Unassigned', priority: d.priority, created: made, upd: made, phone: ph, email: d.email.trim(), emiratesId: d.eid.trim(), lang: d.lang };
      l.contactId = d.contactId; l.mrn = d.mrn;
      BASE.unshift(l); BYID[id] = l;
      return l;
    };
    var createLead = function (d) {
      var l = addLead(d);
      self.setState({ screen: screen === 'detail' ? 'leads' : screen, cl: false, clSeen: true, clHide: false, status: 'All', rf: 'All', quick: {}, lf: {}, lx: {}, lp: Object.assign({}, st.lp, { page: 1 }), toast: { msg: 'Lead ' + l.lid + ' created for ' + l.name, lead: l.id } });
      clearTimeout(self._tt); self._tt = setTimeout(function () { self.setState({ toast: null }); }, 4000);
    };

    var clearAll = function () { self.setState({ status: 'All', rf: 'All', quick: {}, lf: {}, lx: {}, lp: Object.assign({}, st.lp, { page: 1 }) }); };
    var eClear = function () { self.setState({ ef: {}, eq: {}, ex: {}, ep: Object.assign({}, st.ep, { page: 1 }) }); };
    // Leads and Enrollments on phones and tablets, in the form MobileList.jsx expects.
    var mobileList = function (o, x, set, S) {
      return Object.assign({ search: S.fields, q: x.q || '', setQ: function (q) { set({ q: q }); }, field: x.field || 0, setField: function (i) { set({ field: i, q: '' }); }, range: x.range || 'all', setRange: function (r) { set({ range: r }); },
        sort: x.sort || NEWEST, setSort: function (s) { set({ sort: s.key ? s : null }); }, anyFilter: !!x.q || (x.range || 'all') !== 'all' || o.any }, o, { rows: sortBy(o.rows, x.sort || NEWEST) });
    };
    var chipOf = function (c) { return { label: c.label, icon: c.icon, on: c.on, count: c.count, go: c.pick }; };
    var mLeads = !small ? null : mobileList({ card: 'cbLeads', cfg: { title: 'Leads', noun: 'Leads', noScopes: true, statusKey: 'status', tabs: Object.keys(CLS), create: 'Create Lead', dateLabel: 'Created date' }, rows: rows, any: status !== 'All' || !!(q.edd || q.enr) || cnt(lf) > 0,
      tab: status, setTab: function (s) { self.setState({ status: s, rf: 'All' }); }, quick: lChips.map(chipOf), f: lf, setF: function (f) { self.setState({ lf: f }); }, fields: leadFilterFields.filter(function (x) { return !x.locked; }), sorts: [{ label: 'Created', sort: 'created' }, { label: 'Lead score', sort: 'score' }, { label: 'EDD', sort: 'edd' }, { label: 'Name', sort: 'name' }],
      clearAll: clearAll, sendReport: function () { leadReport(true); }, create: function () { self.setState({ cl: true, clSeen: true, clHide: false, clFor: st.clHide ? st.clFor : null }); }, enroll: function (id) { open(id)(); self.setState({ ce: true, ceSeen: true }); } }, lx, setLx, L_SEARCH);
    var mEnr = !small ? null : mobileList({ card: 'cbEnrollments', cfg: { title: 'Enrollments', noun: 'Enrollments', noScopes: true, statusKey: 'status', tabs: E_STATUS, dateLabel: 'Enrolled on' }, rows: eRows, any: ev !== 'All' || cnt(ef) > 0 || EQ.some(function (x) { return eq[x[0]]; }),
      tab: ev, setTab: function (s) { self.setState({ ev: s }); }, quick: eChips.map(chipOf), f: ef, setF: function (f) { self.setState({ ef: f }); }, fields: enrFilterFields, sorts: [{ label: 'Enrolled on', sort: 'created' }, { label: 'EDD', sort: 'edd' }, { label: 'Name', sort: 'name' }],
      clearAll: function () { eClear(); self.setState({ ev: 'All' }); }, sendReport: function () { enrReport(true); }, book: function (id) { openEnr(id)(); self.setState({ bk: initBk(enrAll.filter(function (e) { return e.id === id; })[0], 'bank', false) }); } }, ex, setEx, N_SEARCH);

    return {
      leadReport: leadReport, enrReport: enrReport,
      cl: !!st.cl || (!st.clSeen && ws === 'cbo' && this.props.startModal === 'create'), openCreate: function () { self.setState({ cl: true, clSeen: true, clHide: false, clFor: st.clHide ? st.clFor : null }); }, closeCreate: function () { self.setState({ cl: false, clSeen: true, clHide: false }); }, clHide: !!st.clHide, clKey: st.clKey || 0,
      // Opening a lead from the form hides the form, so its draft is kept until it is resumed or discarded.
      peekLead: function (id) { open(id)(); self.setState({ clHide: true }); }, resumeCreate: function () { self.setState({ clHide: false }); }, createLead: createLead,
      clOpts: { hospitals: HOSPITALS, sources: SOURCES, subs: SUBS, assignees: AGENTS, leadById: function (id) { var e = enrAll.filter(function (x) { return x.leadId === id; })[0]; return Object.assign(decorate(self.eff(id)), { txs: e ? enrTx(e) : [] }); }, patient: st.clFor || null, me: 'Maryam Al Blooshi' },
      toast: st.toast || null, notify: say,
      user: { name: 'Aman Singh', email: 'aman.singh@thb.co.in' },
      openToastLead: st.toast && st.toast.lead ? open(st.toast.lead) : null, closeToast: function () { self.setState({ toast: null }); },
      openCreateFor: function (c) { self.setState({ cl: true, clSeen: true, clHide: false, clFor: c, clKey: (st.clKey || 0) + 1 }); },
      isContacts: isCbo && screen === 'contacts',
      isTasks: isCbo && screen === 'tasks',
      workspaces: WORKSPACES, ws: ws, isCbo: isCbo, wsName: WORKSPACES.filter(function (w) { return w.id === ws; })[0].name,
      setWs: function (id) { self.setState({ ws: id, screen: 'leads', bk: { open: false } }); },
      isBd: ws === 'bd', bdMod: bdMod, setBdMod: function (m) { self.setState({ bdMod: m, bdNew: null, bdRec: '', bdFrom: null }); },
      bdNew: st.bdNew !== undefined ? st.bdNew : (this.props.startModal === 'create' ? { m: bdMod, n: 1 } : null), newBd: function (m) { self.setState({ bdMod: m, bdNew: { m: m, n: Date.now() }, bdRec: '', bdFrom: null }); },
      bdRec: bdRec0, bdTab: st.bdTab || '',
      // Opening a record of another module remembers where it was opened from, so Back returns there.
      openRec: function (id, mod, tab) { var cross = mod && mod !== bdMod; self.setState({ bdRec: id, bdMod: mod || bdMod, bdTab: '', bdNew: null, bdFrom: cross ? { mod: bdMod, id: bdRec0, tab: tab, prev: st.bdFrom } : null }); window.scrollTo(0, 0); },
      backRec: function () { var f = st.bdFrom; self.setState(f ? { bdMod: f.mod, bdRec: f.id, bdTab: f.tab, bdFrom: f.prev } : { bdRec: '', bdTab: '' }); window.scrollTo(0, 0); },
      // Phone and tablet profile page, and the signed-out screen.
      prof: !!st.prof, openProf: function () { self.setState({ prof: true }); }, closeProf: function () { if (st.prof) self.setState({ prof: false }); },
      out: !!st.out, signOut: function () { self.setState({ out: true, prof: false }); }, signIn: function () { self.setState({ out: false }); },
      navC: !!st.navC, toggleNav: function () { self.setState({ navC: !st.navC }); },
      lChips: lChips, leadFilterFields: leadFilterFields, lf: lf, setLf: function (f) { self.setState({ lf: f , lp: Object.assign({}, st.lp, { page: 1 }) }); },
      enrFilterFields: enrFilterFields, ef: ef, setEf: function (f) { self.setState({ ef: f , ep: Object.assign({}, st.ep, { page: 1 }) }); },
      eAny: !!(ex.q || cnt(ef) || EQ.some(function (x) { return eq[x[0]]; })), eClear: eClear, lq: lx.q || '', setLq: function (q) { setLx({ q: q }); }, eq: ex.q || '', setEq: function (q) { setEx({ q: q }); }, mLeads: mLeads, mEnr: mEnr,
      isLeads: isCbo && screen === 'leads', isDetail: isCbo && screen === 'detail', isEnr: isCbo && screen === 'enrollments', isEnrDetail: isCbo && screen === 'enrollment', enr: ENRV,
      ce: isCbo && screen === 'detail' && ld.enrPending && (!!st.ce || (!st.ceSeen && this.props.startModal === 'enroll')), openEnroll: function () { self.setState({ ce: true, ceSeen: true }); }, closeEnroll: function () { self.setState({ ce: false, ceSeen: true }); }, createEnr: createEnr,
      viewEnr: ld.enrId ? openEnr(ld.enrId) : null, upl: st.upl || [], setUpl: function (f) { self.setState({ upl: f, saved: false, esaved: false }); }, atts: (st.atts || {})[screen === 'enrollment' ? sel.id : leadId] || [],
      cboNav: CBO_NAV.map(function (n) { return { id: n[0], label: n[1], icon: n[2], on: n[3].indexOf(screen) >= 0, go: function () { self.setState({ screen: n[0], bk: { open: false } }); } }; }),
      crumb: (CBO_NAV.filter(function (n) { return n[3].indexOf(screen) >= 0; })[0] || CBO_NAV[1])[1],
      isCalls: isCbo && screen === 'calls', isCall: isCbo && screen === 'call', isBulk: isCbo && screen === 'bulk', callId: st.callId || this.props.startCall || '',
      openCall: function (id) { self.setState({ screen: 'call', callId: id }); }, goCalls: function () { self.setState({ screen: 'calls' }); },
      openLead: function (id) { open(id)(); }, addLead: addLead,
      goLeads: function () { self.setState({ screen: 'leads', bk: { open: false } }); }, goEnr: function () { self.setState({ screen: 'enrollments', bk: { open: false } }); },
      rows: lPg.rows, lPager: lPg.pager, isEmpty: rows.length === 0, statusChips: statusChips, subChips: subChips, subOpen: status !== 'All',
      anyFilter: !!lx.q || status !== 'All' || !!(q.edd || q.enr) || cnt(lf) > 0,
      clearAll: clearAll,
      ld: ld, d: d, h: h, c: c, saveLead: saveLead, saved: !!st.saved, history: hist,
      subOpts: (SUBS[d.status] || []).map(function (v) { return { v: v }; }),
      bk: bk,
      dTabs: dTabs, tabDetails: tab === 'details', tabAct: tab === 'act', tabOther: !!EMPTY[tab], tabEmpty: EMPTY[tab] || '',
eTabs: eTabs, eChips: eChips, eRows: ePg.rows, ePager: ePg.pager, eEmpty: eRows.length === 0
    };
  }
}

export { BASE, BYID, SOURCES, SUBS, AGENTS, HOSPITALS };
export default Component;
