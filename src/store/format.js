// Dates and amounts. "Today" is fixed for the prototype, so new records and history use it with the current time.
export const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const TODAY = new Date(2026, 11, 16);
export function pdate(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
export function daysTo(iso) { return iso ? Math.round((pdate(iso) - TODAY) / 86400000) : null; }
export function dd(n) { return ('0' + n).slice(-2); }
export function fmt(iso) { if (!iso) return '—'; var d = pdate(iso); return dd(d.getDate()) + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
export function fmtS(iso) { if (!iso) return '—'; var d = pdate(iso); return dd(d.getDate()) + ' ' + MON[d.getMonth()] + '’' + String(d.getFullYear()).slice(2); }
export function stamp(s) { var a = s.split(', '), p = a[0].split(' '), t = a[1].split(':'), h = +t[0]; return { d: p[0] + ' ' + p[1] + '’' + p[2].slice(2), t: dd(((h + 11) % 12) + 1) + ':' + t[1] + (h < 12 ? ' AM' : ' PM') }; }
export const TODAY_D = dd(TODAY.getDate()) + ' ' + MON[TODAY.getMonth()] + ' ' + TODAY.getFullYear();
export function nowS() { var n = new Date(); return TODAY_D + ', ' + dd(n.getHours()) + ':' + dd(n.getMinutes()); }
export function nowStamp() { return stamp(nowS()); }
export function snake(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); }
export function aed(n) { return 'AED ' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
