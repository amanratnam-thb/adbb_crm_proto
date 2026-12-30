// The shared store: Cord Blood leads and enrollments (edits, history, attachments), their two lists, and app-wide state
// such as the toast and the Create Lead form. Which screen is open is never stored here: it comes from the URL (props.route).
// renderVals() computes everything the screens read with useCrm().
import React from 'react';
import { ENR, E_STATUS, enrPath, nextEnrId } from '../data/enrollments.js';
import { BYID, BASE, SUBS, HOSPITALS, AGENTS, SOURCES } from '../data/leads.js';
import { maskPhone } from '../data/phone.js';
import { recordPath, tabSlug, listPath, newPath, WORKSPACES, homePath, PROFILE, SIGNED_OUT } from '../routing/paths.js';
import { initBk, bookingView } from './booking.js';
import { CrmContext } from './context.js';
import { nowStamp, TODAY_D, aed, fmt, stamp, nowS, TODAY, dd } from './format.js';
import { passAll, findIn, L_SEARCH, N_SEARCH, uniq, paginate, madeOn, NEWEST, sortBy, cnt } from './lists.js';
import { decorate, decorateEnr, isPubPlan, dispatchNote, leadHistory, enrTx, enrHistory, newScore, CLS } from './records.js';

// Fields the Update Lead form can change. Lead type, Emirates ID and source are read-only.
const FIELDS = ['banking','hospital','edd','status','subStatus','priority','assignee'];
const E_FIELDS = ['status','banking','hospital','edd','assignee'];
const E_LBL = { status: 'Enrollment status', banking: 'Banking type', hospital: 'Hospital', edd: 'EDD', assignee: 'Assignee' };
const LBL = {leadType:'Lead type', emiratesId:'Emirates ID', banking:'Banking', hospital:'Hospital', edd:'EDD', source:'Source', status:'Lead status', subStatus:'Lead sub-status', priority:'Priority', assignee:'Assignee'};
const TABS = [['details', 'Lead Details', ''], ['assoc', 'Associated Leads', 'associated-leads'], ['comms', 'Communication History', 'communication'], ['tasks', 'Associated Tasks', 'tasks'], ['act', 'Activity History', 'activity']]; // id, label, URL

export default class CrmStore extends React.Component {
  state = { lastWs: 'cbo' };
  // Unsaved edits belong to the open record, so they are dropped when another one is opened, also by Back and Forward.
  static getDerivedStateFromProps({ route: r, location }, st) {
    const next = {}, rec = r.id ? r.ws + r.module + r.id : '';
    if (r.ws && r.ws !== st.lastWs) next.lastWs = r.ws;
    if (rec !== st.rec) Object.assign(next, { rec, saved: false, draft: null, draftFor: null, edraft: null, esaved: false, upl: [] });
    if (r.sub[0] !== 'book-services' && st.bk) next.bk = null;
    if (location.pathname !== st.at) Object.assign(next, { at: location.pathname, myd: false }, st.cl && !st.clHide ? { cl: false } : null);
    return next;
  }
  render() { return <CrmContext.Provider value={this.renderVals()}>{this.props.children}</CrmContext.Provider>; }
  eff(id) { var ov = (this.state && this.state.ov) || {}; return Object.assign({ emiratesId: '' }, BYID[id], ov[id]); }
  draftOf(id) {
    var st = this.state || {};
    if (st.draftFor === id && st.draft) return st.draft;
    var l = this.eff(id), d = {}; FIELDS.forEach(function (k) { d[k] = l[k] || ''; }); return d;
  }
  renderVals() {
    var self = this, st = this.state || {};
    // Where we are, from the URL. On pages outside a workspace (the profile) the last workspace stays active.
    var route = this.props.route, nav = this.props.navigate, here = this.props.location, sub = route.sub, ws = route.ws || st.lastWs, isCbo = route.ws === 'cbo';
    var leadPath = function (id, sub) { return recordPath('cbo', 'leads', BYID[id].lid, sub); }, enrUrl = function (id, sub) { return recordPath('cbo', 'enrollments', id, sub); };
    // Opens a form that has its own URL over the current record, and closes it again.
    var over = function (path) { nav(path, { state: Object.assign({}, here.state, { modal: true, tab: tabSlug(sub, here.state) }) }); };
    var closeTo = function (path) { if (here.state && here.state.modal) nav(-1); else nav(path, { replace: true }); };
    var onLead = isCbo && route.module === 'leads' && route.id, onEnr = isCbo && route.module === 'enrollments' && route.id;
    var lead = onLead ? Object.values(BYID).filter(function (l) { return l.lid === route.id; })[0] : null, leadId = (lead || BASE[0]).id;
    var all = BASE.map(function (l) { return decorate(self.eff(l.id)); });
    var lf = st.lf || {}, LMAP = { agent: 'assignee' };
    var small = window.matchMedia('(max-width: 1023px)').matches, lx = st.lx || {}, ex = st.ex || {};
    var setX = function (k, pk) { return function (p) { var o = {}; o[k] = Object.assign({}, st[k], p); o[pk] = Object.assign({}, st[pk], { page: 1 }); self.setState(o); }; }, setLx = setX('lx', 'lp'), setEx = setX('ex', 'ep');
    var lFound = all.filter(passAll(lf, function (l, k) { return l[LMAP[k] || k]; })), allL = findIn(lFound, L_SEARCH, lx, small);
    var open = function (id) { return function () { nav(leadPath(id)); }; };
    var openEnr = function (id) { return function () { nav(enrUrl(id)); }; };
    var on = function (b) { return b ? 'on' : ''; };

    // Leads list
    var status = st.status || 'All', rf = st.rf || 'All', q = st.quick || {};
    var passQ = function (l) { return (!q.edd || l.soon) && (!q.enr || l.enrPending); };
    var passS = function (l) { return status === 'All' || l.status === status; };
    var passR = function (l) { return small || status === 'All' || rf === 'All' || l.subStatus === rf; };
    var rowsQ = allL.filter(passQ), rowsS = allL.filter(function (l) { return passS(l) && passR(l); });
    var rows = allL.filter(function (l) { return passQ(l) && passS(l) && passR(l); }).map(function (l) { var tg = []; if (l.enrPending) tg.push({ label: 'Enrollment pending', cls: 'tg-flag' }); return Object.assign({}, l, { open: open(l.id), to: leadPath(l.id), tags: tg, hasTags: tg.length > 0 }); });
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
    var hist = ((st.hx || {})[leadId] || []).concat(leadHistory(BYID[leadId])).map(function (e, i) { return Object.assign({ ti: '', fl: '', fv: '' }, e, { top: i === 0 ? 'top' : '' }); });
    var tab = (TABS.filter(function (t) { return t[2] && t[2] === tabSlug(sub, here.state); })[0] || TABS[0])[0];
    var dTabs = TABS.map(function (t) { return { label: t[1], on: tab === t[0], cls: on(tab === t[0]), pick: function () { nav(leadPath(leadId, t[2]), { state: here.state }); } }; });
    var EMPTY = { assoc: 'associated leads', comms: 'communication history', tasks: 'associated tasks' };
    // Enrollments
    var effE = function (e) { return Object.assign({}, e, (st.eov || {})[e.id]); };
    var enrAll = ENR.map(function (e) { return decorateEnr(effE(e)); });
    var ev = st.ev || 'All', eq = st.eq || {}, ef = st.ef || {};
    var eFound = enrAll.filter(passAll(ef, function (e, k) { return e[k]; })), enrolled = findIn(eFound, N_SEARCH, ex, small);
    var EQ = [['edd','EDD < 21 days','edd', function (e) { return e.soon; }], ['missed','Missed collection','missed', function (e) { return e.collection === 'Missed'; }], ['cert','Certificate issued','cert', function (e) { return e.cert === 'Issued'; }]];
    var passEQ = function (e) { return EQ.every(function (x) { return !eq[x[0]] || x[3](e); }); };
    var passEV = function (e) { return ev === 'All' || e.status === ev; };
    var enrQ = enrolled.filter(passEQ), enrV = enrolled.filter(passEV);
    var eTabs = ['All'].concat(E_STATUS).map(function (s) { return { label: s, on: ev === s, cls: on(ev === s), count: s === 'All' ? enrQ.length : enrQ.filter(function (e) { return e.status === s; }).length, pick: function () { self.setState({ ev: s, ep: Object.assign({}, st.ep, { page: 1 }) }); } }; });
    var eChips = EQ.map(function (x) { return { label: x[1], icon: x[2], on: !!eq[x[0]], cls: on(eq[x[0]]), count: enrV.filter(x[3]).length, pick: function () { var n = Object.assign({}, eq); n[x[0]] = !n[x[0]]; self.setState({ eq: n , ep: Object.assign({}, st.ep, { page: 1 }) }); } }; });
    var eRows = enrolled.filter(function (e) { return passEQ(e) && passEV(e); }).map(function (e) { return Object.assign({}, e, { open: openEnr(e.id), to: enrUrl(e.id), openLead: open(e.leadId), leadTo: leadPath(e.leadId) }); });

    // Enrollment details
    var found = onEnr ? enrAll.filter(function (e) { return e.id === route.id; })[0] : null, sel = found || enrAll[0], closeOver = function () { closeTo(enrUrl(sel.id)); };
    var ed = st.edraft || E_FIELDS.reduce(function (m, k) { m[k] = sel[k] || ''; return m; }, {});
    // Changes the open enrollment, optionally with a new status, and writes one history entry.
    var logEnr = function (patch, status, entry, more) {
      var eov = Object.assign({}, st.eov), ehx = Object.assign({}, st.ehx), s = nowStamp();
      eov[sel.id] = Object.assign({}, eov[sel.id], patch, status ? { status: status, reached: status } : null);
      ehx[sel.id] = [Object.assign({ d: s.d, t: s.t, by: 'You' }, entry)].concat(ehx[sel.id] || []);
      self.setState(Object.assign({ eov: eov, ehx: ehx, edraft: null, esaved: false }, more));
    };
    // Book services: /book-services on an enrollment without services. ?step=review or confirmation opens a later step with sample choices.
    var onBk = !!found && sub[0] === 'book-services', step = { plan: 'plan', review: 'summary', confirmation: 'done' }[new URLSearchParams(here.search).get('step')];
    var B = onBk ? st.bk || (sel.plan ? { open: false } : initBk(sel, step || 'bank', !!step)) : { open: false };
    var setB = function (p) { self.setState({ bk: Object.assign({}, B, p) }); };
    // Private banking waits for the payment. Public banking has none, so it goes straight to consent.
    var commit = function (b) {
      logEnr({ banking: b.banking, plan: b.plan, amt: b.amt, bkRef: b.bkRef, bkDate: TODAY_D, payment: b.isPriv ? 'Pending' : 'None' }, b.isPriv ? null : 'Consent pending',
        { ti: 'Services Booked', rm: b.plan + ' · ' + aed(b.amt) + (b.isPriv ? '. Payment link sent via ' + b.channels : '. No payment needed') }, { bk: Object.assign({}, B, { step: 'done' }) });
    };
    var bk = bookingView(sel, B, setB, commit, closeOver);

    // Payment is normally confirmed by the payment gateway. This lets staff record it by hand.
    var markPaid = function () {
      logEnr({ payment: 'Done' }, 'Consent pending', { ti: 'Payment Received', rm: sel.plan + ' · ' + sel.amtD });
      say('Payment recorded. The enrollment is now Consent pending');
    };
    var parts = (sel.plan || '').split(' + '), ePub = isPubPlan(sel);
    var svc = { has: !!sel.plan, ref: sel.bkRef || 'BK-' + sel.id.slice(4), bookedOn: sel.bkDate || '—', bank: ePub ? 'Public' : 'Private', planName: ePub ? 'Public (AED 0)' : parts[0],
      addons: ePub ? '—' : (parts.slice(1).join(', ') || 'None'), total: sel.amtD, payLabel: sel.payLabel, payCls: sel.payCls, unpaid: sel.payment === 'Pending', markPaid: markPaid,
      book: function () { over(enrUrl(sel.id, 'book-services')); }, resend: function () { say('Payment link sent again to ' + sel.name); } };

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
      self.setState({ eov: eov, ehx: ehx });
      closeOver();
      say('Dispatch saved for ' + sel.name);
    };
    var eTx = enrTx(sel);
    if (sel.status === 'Refund processed' && !ePub) eTx.unshift({ ref: 'RFD-' + sel.id.slice(4), date: sel.refundOn, desc: 'Refund · ' + sel.plan, amt: '- ' + sel.amtD, status: 'Refunded', cls: 'p-inv' });
    var clock = nowS().slice(-5), DSP = { open: !!found && sel.settled && sub[0] === 'dispatches' && sub[1] === 'new', show: function () { over(enrUrl(sel.id, 'dispatches/new')); }, close: closeOver, save: saveDispatch,
      now: { date: TODAY.getFullYear() + '-' + dd(TODAY.getMonth() + 1) + '-' + dd(TODAY.getDate()), time: clock },
      usedKits: enrAll.reduce(function (a, e) { return e.dispatches.reduce(function (b, x) { return b.concat(x.kits); }, a); }, []) };
    var ENRV = { svc: svc, statuses: sel.settled ? E_STATUS.slice(1) : E_STATUS.slice(0, 1), dsp: DSP, e: sel, txs: eTx, path: enrPath(sel), history: ((st.ehx || {})[sel.id] || []).concat(enrHistory(ENR.filter(function (e) { return e.id === sel.id; })[0])).map(top),
      d: ed, set: function (k, val) { var n = Object.assign({}, ed); n[k] = val; self.setState({ edraft: n, esaved: false }); }, save: saveEnr, saved: !!st.esaved,
      openLead: open(sel.leadId), back: function () { nav(listPath('cbo', 'enrollments')); }, hospitals: HOSPITALS, assignees: AGENTS };

    // Create enrollment, from a lead
    var createEnr = function (x) {
      var id = nextEnrId(), at = nowS(), s = stamp(at), ov = Object.assign({}, st.ov), hx = Object.assign({}, st.hx);
      ENR.unshift(Object.assign({}, x, { id: id, leadId: leadId, phone: cur.phone, mrn: cur.mrn || '', plan: '', amt: 0, payment: '', status: 'Payment pending', reached: 'Payment pending', created: at, upd: at, by: 'You' }));
      ov[leadId] = Object.assign({}, ov[leadId], { status: 'Converted', subStatus: 'Enrolled' });
      hx[leadId] = [{ d: s.d, t: s.t, ti: 'Enrollment Created', rm: id, by: 'You' }].concat(hx[leadId] || []);
      self.setState({ ov: ov, hx: hx, draft: null, draftFor: null });
      nav(enrUrl(id), { replace: true });
      say('Enrollment ' + id + ' created for ' + x.name);
    };
    var say = function (msg) { self.setState({ toast: { msg: msg } }); clearTimeout(self._tt); self._tt = setTimeout(function () { self.setState({ toast: null }); }, 3000); };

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
    // What Send Report sends: the list with its search and filters, but any date (the modal has its own date range).
    var reportOf = function (noun, label, rows, x) { return { noun: noun, label: label, dir: 'past', dateOf: madeOn, rows: rows, range: small ? x.range || 'all' : 'all' }; };
    var anyDate = function (x) { return Object.assign({}, x, { range: 'all' }); };
    var leadReport = reportOf('Leads', 'Created date', findIn(lFound, L_SEARCH, anyDate(lx), small).filter(function (l) { return passQ(l) && passS(l) && passR(l); }), lx);
    var enrReport = reportOf('Enrollments', 'Enrolled on', findIn(eFound, N_SEARCH, anyDate(ex), small).filter(function (e) { return passEQ(e) && passEV(e); }), ex);

    // Create lead: /cord-blood/leads/new from the Leads list. From a contact or a call it opens over that page (st.cl).
    var atNewLead = isCbo && route.module === 'leads' && route.creating;
    var openCreate = function () { self.setState({ clHide: false, clFor: st.clHide ? st.clFor : null }); nav(newPath('cbo', 'leads'), { state: { modal: true } }); };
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
      self.setState({ cl: false, clHide: false, status: 'All', rf: 'All', quick: {}, lf: {}, lx: {}, lp: Object.assign({}, st.lp, { page: 1 }), toast: { msg: 'Lead ' + l.lid + ' created for ' + l.name, lead: l.id } });
      clearTimeout(self._tt); self._tt = setTimeout(function () { self.setState({ toast: null }); }, 4000);
      if (atNewLead) nav(listPath('cbo', 'leads'), { replace: true }); else if (onLead) nav(listPath('cbo', 'leads'));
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
      clearAll: clearAll, report: leadReport, create: openCreate, enroll: function (id) { nav(leadPath(id, 'enrollments/new')); } }, lx, setLx, L_SEARCH);
    var mEnr = !small ? null : mobileList({ card: 'cbEnrollments', cfg: { title: 'Enrollments', noun: 'Enrollments', noScopes: true, statusKey: 'status', tabs: E_STATUS, dateLabel: 'Enrolled on' }, rows: eRows, any: ev !== 'All' || cnt(ef) > 0 || EQ.some(function (x) { return eq[x[0]]; }),
      tab: ev, setTab: function (s) { self.setState({ ev: s }); }, quick: eChips.map(chipOf), f: ef, setF: function (f) { self.setState({ ef: f }); }, fields: enrFilterFields, sorts: [{ label: 'Enrolled on', sort: 'created' }, { label: 'EDD', sort: 'edd' }, { label: 'Name', sort: 'name' }],
      clearAll: function () { eClear(); self.setState({ ev: 'All' }); }, report: enrReport, book: function (id) { nav(enrUrl(id, 'book-services')); } }, ex, setEx, N_SEARCH);

    return {
      leadReport: leadReport, enrReport: enrReport,
      cl: !!st.cl || atNewLead, openCreate: openCreate, clHide: !!st.clHide && !atNewLead, clKey: st.clKey || 0,
      closeCreate: function () { self.setState({ cl: false, clHide: false }); if (atNewLead) closeTo(listPath('cbo', 'leads')); },
      // Opening a lead from the form hides the form, so its draft is kept until it is resumed or discarded.
      peekLead: function (id) { self.setState({ cl: true, clHide: true }); open(id)(); }, resumeCreate: function () { self.setState({ clHide: false }); }, createLead: createLead,
      clOpts: { hospitals: HOSPITALS, sources: SOURCES, subs: SUBS, assignees: AGENTS, leadById: function (id) { var e = enrAll.filter(function (x) { return x.leadId === id; })[0]; return Object.assign(decorate(self.eff(id)), { txs: e ? enrTx(e) : [] }); }, patient: st.clFor || null, me: 'Maryam Al Blooshi' },
      toast: st.toast || null, notify: say,
      small: small,
      // Placeholder user: phone, role, team and status are made up.
      user: { name: 'Aman Singh', email: 'aman.singh@thb.co.in', phone: '+971 50 ••• 2416', role: 'Operations Manager', team: 'Cord Blood Operations', online: true },
      myd: !!st.myd, openMyd: function () { self.setState({ myd: true }); }, closeMyd: function () { self.setState({ myd: false }); },
      openToastLead: st.toast && st.toast.lead ? open(st.toast.lead) : null, closeToast: function () { self.setState({ toast: null }); },
      openCreateFor: function (c) { self.setState({ cl: true, clHide: false, clFor: c, clKey: (st.clKey || 0) + 1 }); },
      route: route, workspaces: WORKSPACES, ws: ws, wsName: WORKSPACES.filter(function (w) { return w.id === ws; })[0].name,
      setWs: function (id) { nav(homePath(id)); },
      openProf: function () { nav(PROFILE, { state: { modal: true } }); }, closeProf: function () { closeTo(homePath(ws)); }, signOut: function () { nav(SIGNED_OUT, { replace: true }); },
      navC: !!st.navC, toggleNav: function () { self.setState({ navC: !st.navC }); },
      lChips: lChips, leadFilterFields: leadFilterFields, lf: lf, setLf: function (f) { self.setState({ lf: f , lp: Object.assign({}, st.lp, { page: 1 }) }); },
      enrFilterFields: enrFilterFields, ef: ef, setEf: function (f) { self.setState({ ef: f , ep: Object.assign({}, st.ep, { page: 1 }) }); },
      eAny: !!(ex.q || cnt(ef) || EQ.some(function (x) { return eq[x[0]]; })), eClear: eClear, lq: lx.q || '', setLq: function (q) { setLx({ q: q }); }, eq: ex.q || '', setEq: function (q) { setEx({ q: q }); }, mLeads: mLeads, mEnr: mEnr,
      leadFound: !!lead, enrFound: !!found, enr: ENRV,
      ce: !!lead && ld.enrPending && sub[0] === 'enrollments' && sub[1] === 'new', openEnroll: function () { over(leadPath(leadId, 'enrollments/new')); }, closeEnroll: function () { closeTo(leadPath(leadId)); }, createEnr: createEnr,
      viewEnr: ld.enrId ? openEnr(ld.enrId) : null, upl: st.upl || [], setUpl: function (f) { self.setState({ upl: f, saved: false, esaved: false }); }, atts: (st.atts || {})[onEnr ? sel.id : leadId] || [],
      openLead: function (id) { open(id)(); }, addLead: addLead, goLeads: function () { nav(listPath('cbo', 'leads')); },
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
