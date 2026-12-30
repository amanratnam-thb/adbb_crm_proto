// The URL structure, in one place: /<workspace>/<module>/<record ID>/<tab or action>.
//   list            /cord-blood/leads
//   create form     /cord-blood/leads/new
//   record          /cord-blood/leads/LD-26-0398
//   record tab      /cord-blood/leads/LD-26-0398/activity
//   update form     /cord-blood/leads/LD-26-0398/edit            (phones and tablets; desktop shows it next to the details)
//   child record    /cord-blood/leads/LD-26-0398/enrollments/new
// Links, menus and pages all read WORKSPACES and the helpers below. Never write a path by hand.

// Module: [id, slug, label, icon, name of one record, on the bottom menu of phones and tablets]. The id is only used in code.
const mod = ([id, slug, label, icon, record, bar]) => ({ id, slug, label, icon, record, bar: bar !== false });
export const WORKSPACES = [
  { id: 'cbo', slug: 'cord-blood', name: 'Cord Blood Operations', icon: 'grid', bg: '#E6F7FB', fg: '#0E7490', home: 'leads', modules: [
    ['calls', 'call-logs', 'Call Logs', 'phone', 'Call Log'], ['leads', 'leads', 'Leads', 'users', 'Lead'], ['enrollments', 'enrollments', 'Enrollments', 'database', 'Enrollment'],
    ['tasks', 'tasks', 'Tasks', 'task', 'Task'], ['contacts', 'contacts', 'Contacts', 'contact', 'Contact'], ['bulk', 'bulk-upload', 'Bulk Upload', 'upload', '', false]
  ].map(mod) },
  { id: 'bd', slug: 'business-development', name: 'Business Development', icon: 'briefcase', bg: '#EEF2FF', fg: '#4338CA', home: 'accounts', modules: [
    ['accounts', 'accounts', 'Accounts', 'building', 'Account'], ['leads', 'leads', 'Leads', 'users', 'Lead'], ['deals', 'deals', 'Deals', 'deal', 'Deal'], ['contacts', 'contacts', 'Contacts', 'contact', 'Contact'],
    ['visits', 'activities', 'Activity', 'pin', 'Activity'], ['tasks', 'tasks', 'Tasks', 'task', 'Task'], ['referral', 'referral-leads', 'Referral Leads', 'userplus', 'Lead', false]
  ].map(mod) },
  { id: 'admin', slug: 'admin', name: 'Admin - Self Sufficiency', icon: 'shield', bg: '#ECFDF5', fg: '#047857', modules: [] }
];
const wsOf = (id) => WORKSPACES.find((w) => w.id === id);

export const listPath = (ws, module) => '/' + wsOf(ws).slug + '/' + wsOf(ws).modules.find((m) => m.id === module).slug;
export const newPath = (ws, module) => listPath(ws, module) + '/new';
export const recordPath = (ws, module, id, sub) => listPath(ws, module) + '/' + encodeURIComponent(id) + (sub ? '/' + sub : '');
export const homePath = (ws) => (wsOf(ws).home ? listPath(ws, wsOf(ws).home) : '/' + wsOf(ws).slug);
export const PROFILE = '/profile', SIGNED_OUT = '/signed-out';

// What a path points to: { ws, module, id, sub, creating }. id is '' on a list, sub holds the parts after the record.
export function parsePath(pathname) {
  const [w, m, id, ...sub] = pathname.split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch (e) { return p; } });
  const ws = WORKSPACES.find((x) => x.slug === w), module = ws && ws.modules.find((x) => x.slug === m);
  return { ws: ws ? ws.id : '', module: module ? module.id : '', id: module && id && id !== 'new' ? id.toUpperCase() : '', creating: !!module && id === 'new', sub };
}
// The tab part of a record's path. A form opened over a record (edit, book-services, .../new) keeps the tab it was opened from.
export const isAction = (sub) => sub[0] === 'edit' || sub[0] === 'book-services' || sub[1] === 'new';
export const tabSlug = (sub, state) => (isAction(sub) ? (state && state.tab) || '' : sub[0] || '');

// Addresses used before the app had real URLs, such as /?screen=detail&lead=ananya. leadNo(key) returns a lead's ID.
export function legacyPath(search, leadNo) {
  const q = new URLSearchParams(search), g = (k) => q.get(k) || '', modal = g('modal');
  if (g('ws') === 'admin') return homePath('admin');
  if (g('ws') === 'bd') {
    const m = g('mod') === 'activity' ? 'visits' : g('mod'), module = wsOf('bd').modules.some((x) => x.id === m) ? m : 'accounts', id = g({ accounts: 'account', deals: 'deal', contacts: 'contact' }[module] || '-');
    return id ? recordPath('bd', module, id) : modal === 'create' ? newPath('bd', module) : listPath('bd', module);
  }
  const s = g('screen'), lead = leadNo(g('lead') || 'ananya');
  if (s === 'detail' && lead) return recordPath('cbo', 'leads', lead, modal === 'enroll' ? 'enrollments/new' : '');
  if (s === 'enrollment' && g('enr')) return recordPath('cbo', 'enrollments', g('enr'), { plan: 'book-services?step=plan', summary: 'book-services?step=review', done: 'book-services?step=confirmation' }[modal] || '');
  if (s === 'call' && g('call')) return recordPath('cbo', 'calls', g('call'));
  if (modal === 'create') return newPath('cbo', 'leads');
  return ['calls', 'enrollments', 'tasks', 'contacts', 'bulk'].includes(s) ? listPath('cbo', s) : homePath('cbo');
}
