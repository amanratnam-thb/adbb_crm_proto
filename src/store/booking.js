// Book Services: plans, prices, and everything the drawer shows for the current step.
import { aed } from './format.js';

// Prices are AED placeholders.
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

// The draft of a new booking. preset fills it in, for links that open a later step.
export function initBk(l, step, preset) {
  return { open: true, step: step === 'plan' ? 'bank' : (step || 'bank'), banking: l.banking === 'Public' ? 'Public' : 'Private', plan: preset ? 'silver' : '',
    addons: preset ? { tissue: true } : {}, ch: { sms: true, wa: true, email: true } };
}

// sel: the enrollment. B: the draft, changed with setB(patch). onCommit(booking) saves it.
export function bookingView(sel, B, setB, onCommit, close) {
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
  var commit = function () { onCommit({ banking: B.banking, plan: planLabel, amt: total, bkRef: ref, isPriv: isPriv, channels: chNames.join(', ') }); };
  var nextStep = function () {
    if (B.step === 'bank') return setB({ step: isPriv ? 'addons' : 'summary' });
    if (B.step === 'addons') return setB({ step: 'summary' });
    if (B.step === 'summary') return commit();
    close();
  };
  var backStep = function () { setB({ step: B.step === 'summary' && isPriv ? 'addons' : 'bank' }); };
  return {
    open: !!B.open, close: close, showSteps: B.step !== 'done',
    steps: steps.map(function (x, i) { return { n: i + 1, label: x[1], cls: i < idx ? 'done' : (i === idx ? 'cur' : ''), more: i < steps.length - 1 }; }),
    sBank: B.step === 'bank', sAdd: B.step === 'addons', sSum: B.step === 'summary', sDone: B.step === 'done',
    isPriv: isPriv, isPub: !isPriv, privCls: isPriv ? 'rc on' : 'rc', pubCls: !isPriv ? 'rc on' : 'rc',
    p: sel, prefPriv: sel.banking === 'Private', prefPub: sel.banking === 'Public',
    pickPriv: function () { setB({ banking: 'Private' }); }, pickPub: function () { setB({ banking: 'Public' }); },
    plans: PLANS.map(function (p) { return Object.assign({}, p, { priceD: aed(p.price), on: B.plan === p.id, cls: B.plan === p.id ? 'rc on' : 'rc', pick: function () { setB({ plan: p.id }); } }); }),
    addons: ADDONS.map(function (a) { var o = !!(B.addons || {})[a.id]; return Object.assign({}, a, { priceD: aed(a.price), on: o, cls: o ? 'rc on' : 'rc', toggle: function () { var n = Object.assign({}, B.addons); n[a.id] = !n[a.id]; setB({ addons: n }); } }); }),
    lines: lines, subD: aed(sub), vatD: aed(vat), totalD: aed(total), bankLabel: isPriv ? 'Private banking' : 'Public banking', planLabel: planLabel, ref: ref,
    chans: CHANS.map(function (x) { var o = !!chOn[x[0]]; return { label: x[1], on: o, cls: o ? 'on' : '', toggle: function () { var n = Object.assign({}, chOn); n[x[0]] = !n[x[0]]; setB({ ch: n }); } }; }),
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
}
