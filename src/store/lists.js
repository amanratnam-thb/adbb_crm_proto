// Filtering, searching, sorting and paging of the Leads and Enrollments lists.
import { inRange } from '../data/ranges.js';

export function uniq(arr) { return arr.filter(function (x, i) { return x && arr.indexOf(x) === i; }).sort(); }
// f: applied filters {key: [values]}; get(l, key) reads the comparable value from a row.
export function passAll(f, get) { return function (l) { return Object.keys(f).every(function (k) { var v = f[k] || []; return !v.length || v.indexOf(get(l, k)) >= 0; }); }; }
// Slice rows for the current page; returns the page rows and a pager.
export function paginate(rows, page, size, set) {
  var total = rows.length, pages = Math.max(1, Math.ceil(total / size)), p = Math.min(Math.max(1, page), pages);
  var nums = [];
  for (var i = 1; i <= pages; i++) { if (i === 1 || i === pages || Math.abs(i - p) <= 1) nums.push(i); else if (nums[nums.length - 1] !== '…') nums.push('…'); }
  return { rows: rows.slice((p - 1) * size, p * size), pager: {
    total: total, page: p, pages: pages, size: size, from: total ? (p - 1) * size + 1 : 0, to: Math.min(p * size, total),
    nums: nums, go: function (n) { set({ page: n }); }, setSize: function (n) { set({ page: 1, size: n }); } } };
}
export function cnt(f) { return Object.keys(f || {}).filter(function (k) { return (f[k] || []).length; }).length; }
// Search fields of the two lists on phones and tablets: [name, value, placeholder]. Desktop searches the text in `all`.
export const L_SEARCH = { all: function (l) { return [l.name, l.phone, l.hospital, l.lid].join(' '); }, fields: [['Name', function (l) { return l.name; }], ['Phone', function (l) { return l.phone; }, 'e.g. 3871'], ['Hospital', function (l) { return l.hospital; }], ['Lead ID', function (l) { return l.lid; }, 'e.g. LD-26-0398']] };
export const N_SEARCH = { all: function (e) { return [e.name, e.mrn, e.id].join(' '); }, fields: [['Name', function (e) { return e.name; }], ['Enrollment ID', function (e) { return e.id; }, 'e.g. ENR-26-0412'], ['MRN', function (e) { return e.mrn; }, 'e.g. MRN-204118'], ['Lead ID', function (e) { return e.lid; }, 'e.g. LD-26-0367']] };
export const NEWEST = { key: 'created', dir: -1 };
export const madeOn = function (r) { return new Date(r.created.replace(',', '')); };
// x: { q, field, range, sort } of a list. Field, date and sort only exist on small screens.
export function findIn(rows, S, x, small) {
  var q = (x.q || '').trim().toLowerCase(), get = small ? S.fields[x.field || 0][1] : S.all;
  return rows.filter(function (r) { return (!q || String(get(r) || '').toLowerCase().indexOf(q) >= 0) && (!small || inRange(madeOn(r), x.range || 'all')); });
}
export function sortBy(rows, s) {
  if (!s) return rows;
  var get = function (r) { return s.key === 'created' ? +madeOn(r) : r[s.key]; };
  return rows.slice().sort(function (a, b) { var x = get(a), y = get(b); if (x == null || x === '') return 1; if (y == null || y === '') return -1; return (x > y ? 1 : x < y ? -1 : 0) * s.dir; });
}
