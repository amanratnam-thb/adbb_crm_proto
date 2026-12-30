// Create forms for the Business Development workspace: Account, Contact, Lead, Deal, Activity, Task.
// Each form saves its record at the top of its list in bdData.js, then calls onCreate(message, record).
// `preset` pre-fills a form, for example { account: 'Al Bateen Women’s Hospital' }.
import React, { useEffect, useRef, useState } from 'react';
import { Icon, MultiSelect } from './ui.jsx';
import { Field, Pick, PhoneField, EMAIL_OK } from './form.jsx';
import { AttachField } from './parts.jsx';
import LocationPicker from './LocationPicker.jsx';
import { localDigits, maskPhone } from './phone.js';
import { CITY } from './contacts.js';
import {
  ME, TODAY, ASSIGNEES, REGIONS, STAGES, subsFor, DEAL_TYPES, CURRENCIES, UNITS, probOf, toUsd, SERVICE_LINES, SPECIALITY, ACTIVITY_TYPES, GEO_TYPES, fmtD, fmtDT,
  accounts, contacts, b2bLeads, deals, visits, tasks, contactsOf
} from './bdData.js';

// ---------- picklists (assumed where the design does not show the values) ----------
export const ACC_TYPES = ['Hospital', 'Clinic', 'Doctor', 'Corporate', 'Insurance Provider', 'TPA'];
export const CATEGORIES = ['A Plus', 'A', 'B', 'C'];
export const ACC_STATUS = ['Prospect', 'Empanelling', 'Active Contracted', 'Inactive'];
export const DATA_QUALITY = ['Verified', 'Self Verified', 'Unverified'];
export const SALUTATIONS = ['Dr', 'Mr', 'Mrs', 'Ms'];
export const GENDERS = ['Female', 'Male', 'Prefer not to say'];
export const ROLE_TYPES = ['Clinical', 'Administrative', 'Procurement', 'Finance', 'Human Resources', 'Insurance'];
export const AUTHORITY = ['Decision Maker', 'Influencer', 'Champion', 'Gatekeeper'];
export const CHANNELS = ['Phone', 'Email', 'WhatsApp'];
export const STRENGTH = ['Strong', 'Moderate', 'Weak', 'New'];
export const CON_STATUS = ['Active', 'Inactive'];
export const FREQUENCY = ['Weekly', 'Every 2 weeks', 'Monthly', 'Quarterly', 'As needed'];
const LEAD_SOURCES = ['Manually Created', 'Website', 'Phone', 'Email', 'Event'];
const LEAD_CHANNELS = ['Walk In', 'Tender RFP', 'Trade Show', 'Website', 'Referral', 'Conference'];
const INTERESTS = ['Cord Blood Banking', 'Cord Tissue Banking', 'Public Donation', 'Corporate Benefit', 'Antenatal Education'];
const LEAD_STATUS = ['New', 'Contacted', 'Qualified', 'Converted', 'Disqualified'];
const PRIORITIES = ['High', 'Medium', 'Low'];
const OUTCOMES = ['Positive', 'Neutral', 'Negative'];
const TASK_TYPES = ['Internal', 'Callback', 'Approval', 'Site Visit', 'Follow Up', 'Email', 'Contract Renewal'];
const TASK_STATUS = ['Pending', 'In Progress', 'Done', 'Cancelled'];
// Country > emirate or region > cities.
export const UAE = 'United Arab Emirates';
export const GEO = {
  [UAE]: Object.keys(CITY).reduce((m, c) => { (m[CITY[c]] = m[CITY[c]] || []).push(c); return m; }, {}),
  'Saudi Arabia': { 'Riyadh': ['Riyadh'], 'Makkah': ['Jeddah', 'Makkah'], 'Eastern Province': ['Dammam', 'Al Khobar'] },
  'Oman': { 'Muscat': ['Muscat'], 'Dhofar': ['Salalah'], 'Al Buraimi': ['Al Buraimi'] },
  'Qatar': { 'Doha': ['Doha'], 'Al Rayyan': ['Al Rayyan'] },
  'Bahrain': { 'Capital': ['Manama'], 'Muharraq': ['Muharraq'] },
  'Kuwait': { 'Al Asimah': ['Kuwait City'], 'Hawalli': ['Hawalli', 'Salmiya'] }
};

// ---------- helpers ----------
const nextId = (prefix, list) => prefix + String(list.reduce((m, r) => Math.max(m, +r.id.split('-')[1]), 0) + 1).padStart(5, '0');
const now = () => new Date(TODAY);
export const day = (s, t) => (s ? new Date(s + 'T' + (t || '18:00')) : null);
const isoLocal = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const digitsOnly = (s) => s.replace(/\D/g, '');
const commas = (s) => (s ? Number(s).toLocaleString('en-US') : '');
export const pct = (s) => (s === '' || (/^\d{1,3}(\.\d{1,2})?$/.test(s) && +s <= 100) ? '' : 'Enter a number from 0 to 100');
export const accNames = () => accounts.map((a) => a.name).sort((a, b) => a.localeCompare(b));
const accOf = (name) => accounts.find((a) => a.name === name);
const conOf = (id) => contacts.find((c) => c.id === id);
const dealOpts = (acc) => deals.filter((x) => x.account === acc).map((x) => ({ value: x.id, label: x.id + ' · ' + x.name }));
const visitOpts = (acc) => visits.filter((x) => x.account === acc).map((x) => ({ value: x.id, label: x.id + ' · ' + x.type + ', ' + fmtD(x.checkIn) }));

// Draft state, error display and field builders shared by the forms.
// check(d) returns { field: message }. onSet(next, key, value) can adjust other fields.
export function useForm(prefix, initial, check, onSet) {
  const [d, setD] = useState(initial);
  const [tried, setTried] = useState(false);
  const errs = check(d), bad = Object.keys(errs).filter((k) => errs[k]);
  const set = (k) => (v) => setD((x) => {
    const val = v && v.target ? v.target.value : v, n = Object.assign({}, x, { [k]: val });
    return onSet ? onSet(n, k, val, x) || n : n;
  });
  const isBad = (k) => tried && !!errs[k];
  const id = (k) => prefix + '-' + k;
  const wrap = (k, label, o, el) => (
    <Field key={k} id={id(k)} label={label} req={o.req} action={o.action}>
      {el}
      {isBad(k) ? <span className="ferr" role="alert">{errs[k]}</span> : null}
    </Field>
  );
  return {
    d, setD, set, tried, setTried, bad, isBad, errs, wrap, id,
    text: (k, label, o = {}) => wrap(k, label, o, (
      <input id={id(k)} type={o.type || 'text'} inputMode={o.mode} autoFocus={o.focus} autoComplete="off" aria-invalid={isBad(k)} className={`in ${isBad(k) ? 'bad' : ''}`} style={{ paddingRight: '12px' }} placeholder={o.ph || label}
        value={o.money ? commas(d[k]) : d[k]} onChange={(e) => set(k)(o.money ? digitsOnly(e.target.value).slice(0, 12) : e.target.value)} />
    )),
    pick: (k, label, opts, o = {}) => wrap(k, label, o, (
      <Pick id={id(k)} value={d[k]} onChange={set(k)} ph={o.ph || 'Select ' + label.toLowerCase()} opts={opts} disabled={o.disabled} bad={isBad(k)} clear={!o.req && !o.fixed} />
    )),
    multi: (k, label, options, ph) => wrap(k, label, {}, <MultiSelect label={label} options={options} value={d[k]} onChange={set(k)} ph={ph} />),
    area: (k, label, o = {}) => wrap(k, label, o, (
      <div className="ta-w">
        <textarea id={id(k)} aria-invalid={isBad(k)} className={`in ta ${isBad(k) ? 'bad' : ''}`} maxLength={o.max || 200} placeholder={o.ph || label} value={d[k]} onChange={set(k)} />
        <span aria-hidden="true">{d[k].length + '/' + (o.max || 200)}</span>
      </div>
    )),
    toggle: (k, label, text) => wrap(k, label, {}, (
      <button type="button" id={id(k)} role="switch" aria-checked={d[k]} className="swt" onClick={() => set(k)(!d[k])}><i />{text || (d[k] ? 'Yes' : 'No')}</button>
    ))
  };
}

export const Sec = ({ title, children }) => <section><h3 className="cl-sec">{title}</h3>{children}</section>;
export const Grid = ({ two, children }) => <div className={`cl-g ${two ? 'two' : ''}`}>{children}</div>;

// Modal frame. `child` is a second modal opened from this one; Escape then only closes that one.
export function Shell({ f, title, button, onClose, onSave, child, children }) {
  useEffect(() => {
    if (child) return undefined;
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k);
  }, [onClose, child]);
  const ref = useRef(null);
  const submit = (e) => {
    e.preventDefault(); f.setTried(true);
    if (!f.bad.length) { onSave(); return; }
    setTimeout(() => { const el = ref.current && ref.current.querySelector('.bad'); if (el) el.scrollIntoView({ block: 'center' }); });
  };
  return (
    <>
      <div className="ov" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <form ref={ref} className="md cl-md" role="dialog" aria-modal="true" aria-labelledby={f.id('heading')} onSubmit={submit} noValidate>
          <div className="cl-hd">
            <h2 id={f.id('heading')}>{title}</h2>
            <button type="button" className="ib" aria-label="Close" onClick={onClose}><Icon name="x" size={18} /></button>
          </div>
          <div className="cl-bd">{children}</div>
          <div className="cl-ft">
            {f.tried && f.bad.length ? <span className="ferr" style={{ textAlign: 'center' }}>{'Fix the highlighted fields to continue.'}</span> : null}
            <button type="submit" className="btn" style={{ width: '100%', height: '40px' }}>{button || title}</button>
          </div>
        </form>
      </div>
      {child}
    </>
  );
}

// Contact picker that follows the chosen account, with a shortcut to add a contact to it.
function useContactPick(f, key, label, req) {
  const [adding, setAdding] = useState(false);
  const acc = f.d.account, list = acc ? contactsOf({ name: acc }) : [];
  const field = f.pick(key, label, list.map((c) => ({ value: c.id, label: c.name + (c.role ? ' · ' + c.role : '') })), {
    req, disabled: !list.length, ph: !acc ? 'Select an account first' : (list.length ? undefined : 'No contacts on this account'),
    action: acc ? <button type="button" className="fl-a" onClick={() => setAdding(true)}><Icon name="plus" size={12} />{'Create contact'}</button> : null
  });
  const modal = adding ? <BdContactForm preset={{ account: acc }} onClose={() => setAdding(false)} onCreate={(m, c) => { setAdding(false); f.set(key)(contactsOf({ name: acc }).includes(c) ? c.id : ''); }} /> : null;
  return [field, modal];
}
// Changing the account clears everything that was picked from the previous one.
const resetOn = (...keys) => (n, k, v, old) => { if (k === 'account' && v !== old.account) keys.forEach((x) => { n[x] = ''; }); return n; };
const depPh = (d, what) => (d.account ? 'No ' + what + ' on this account' : 'Select an account first');

// ---------- account ----------
// Checks and linked fields, shared with the Update Account panel. self: the account being edited, if any.
export const accountRules = (self) => ({
  check: (d) => ({
    name: !d.name.trim() ? 'Enter the account name' : (accounts.some((a) => a !== self && a.name.toLowerCase() === d.name.trim().toLowerCase()) ? 'An account with this name already exists' : ''),
    type: d.type ? '' : 'Select an account type', status: d.status ? '' : 'Select a status', assignee: d.assignee ? '' : 'Select an assignee', region: d.region ? '' : 'Select a sales region',
    area: d.area.trim() ? '' : 'Enter the area', city: d.city ? '' : (d.state ? 'Select a city' : 'Select the emirate, then the city')
  }),
  onSet: (n, k, v) => {
    if (k === 'country') Object.assign(n, { state: '', city: '' });
    if (k === 'state') n.city = (GEO[n.country][v] || []).length === 1 ? GEO[n.country][v][0] : '';
    if (k === 'assignee') n.second = n.second.filter((x) => x !== v);
    return n;
  }
});
export function BdAccountForm({ onClose, onCreate }) {
  const rules = accountRules(null), f = useForm('ba', {
    name: '', legacy: '', type: '', category: '', status: '', salesList: false, quality: '', assignee: ME, second: [], region: '',
    addr1: '', addr2: '', area: '', country: UAE, state: '', city: '', pobox: '', website: '', remarks: '', geo: null
  }, rules.check, rules.onSet);
  const { d } = f, states = GEO[d.country] || {}, cities = states[d.state] || [], uae = d.country === UAE;
  const save = () => {
    const r = Object.assign({}, d, { id: nextId('B2BA-', accounts), name: d.name.trim(), area: d.area.trim(), created: now(), createdBy: ME, updated: now(), openDeals: 0 });
    accounts.unshift(r); onCreate('Account ' + r.id + ' created for ' + r.name, r);
  };
  return (
    <Shell f={f} title="Create Account" onClose={onClose} onSave={save}>
      <Sec title="Account information">
        <Grid>
          {f.text('name', 'Account name', { req: true, focus: true })}
          {f.text('legacy', 'Legacy code')}
          {f.pick('type', 'Account type', ACC_TYPES, { req: true })}
          {f.pick('category', 'Category', CATEGORIES)}
          {f.pick('status', 'Status', ACC_STATUS, { req: true })}
          {f.toggle('salesList', 'On sales list', d.salesList ? 'Enabled' : 'Disabled')}
          {f.pick('quality', 'Data quality', DATA_QUALITY)}
        </Grid>
      </Sec>
      <Sec title="Ownership & territory">
        <Grid>
          {f.pick('assignee', 'Assignee', ASSIGNEES, { req: true })}
          {f.multi('second', 'Secondary assignee(s)', ASSIGNEES.filter((a) => a !== d.assignee), 'Select secondary assignees')}
          {f.pick('region', 'Sales region', Object.keys(REGIONS), { req: true })}
        </Grid>
      </Sec>
      <Sec title="Location details">
        <Grid two>{f.text('addr1', 'Address line 1')}{f.text('addr2', 'Address line 2')}</Grid>
        <Grid>
          {f.text('area', 'Area', { req: true })}
          {f.pick('country', 'Country', Object.keys(GEO), { fixed: true })}
          {f.pick('state', uae ? 'Emirate' : 'Region', Object.keys(states))}
          {f.pick('city', 'City', cities, { req: true, disabled: !cities.length, ph: cities.length ? undefined : 'Select ' + (uae ? 'an emirate' : 'a region') + ' first' })}
          {f.text('pobox', 'P.O. Box')}
          {f.text('website', 'Website')}
        </Grid>
        {f.area('remarks', 'Remarks')}
        {f.wrap('geo', 'Location search', {}, (
          <LocationPicker id="ba-geo" value={d.geo} city={d.city} onChange={f.set('geo')}
            onPlace={(p) => f.setD((x) => Object.assign({}, x, { geo: { lat: p.lat, lng: p.lng }, area: p.area, country: UAE, state: p.emirate, city: p.city }))} />
        ))}
      </Sec>
    </Shell>
  );
}

// ---------- contact ----------
export function BdContactForm({ preset, onClose, onCreate }) {
  const f = useForm('bc', {
    title: '', first: '', middle: '', last: '', dob: '', gender: '', role: '', roleType: '', authority: '',
    code: '+971', phone: '', code2: '+971', phone2: '', landline: '', email: '', channel: '', strength: '', status: 'Active',
    links: [{ account: (preset && preset.account) || '', freq: '' }]
  }, (d) => {
    const n = localDigits(d.phone, d.code), n2 = localDigits(d.phone2, d.code2);
    return {
      first: d.first.trim() ? '' : 'Enter the first name', last: d.last.trim() ? '' : 'Enter the last name',
      phone: n.length >= 8 ? '' : (n ? 'Enter a valid mobile number' : 'Enter the mobile number'), phone2: n2 && n2.length < 8 ? 'Enter a valid mobile number' : '',
      email: !d.email.trim() ? 'Enter the email' : (EMAIL_OK(d.email.trim()) ? '' : 'Enter a valid email'), channel: d.channel ? '' : 'Select a preferred contact channel',
      links: d.links.every((l) => l.account) ? '' : 'Select an account'
    };
  });
  const { d } = f;
  const setLink = (i, k) => (v) => f.set('links')(d.links.map((l, j) => (j === i ? Object.assign({}, l, { [k]: v }) : l)));
  const save = () => {
    const names = d.links.map((l) => l.account), acc = accOf(names[0]), { phone, phone2, links, ...rest } = d, n2 = localDigits(phone2, d.code2);
    const r = Object.assign(rest, {
      id: nextId('B2BC-', contacts), first: d.first.trim(), last: d.last.trim(), name: [d.title, d.first, d.middle, d.last].map((x) => x.trim()).filter(Boolean).join(' '),
      mobile: maskPhone(d.code, localDigits(phone, d.code)), mobile2: n2 ? maskPhone(d.code2, n2) : '', email: d.email.trim(), role: d.role.trim() || d.roleType,
      account: names[0], accounts: names, links, accountArea: acc.area + ', ' + acc.region, speciality: '', assignee: acc.assignee, created: now(), createdBy: ME
    });
    contacts.unshift(r); onCreate('Contact ' + r.id + ' created for ' + r.name, r);
  };
  const mobile = (k, code, label, req) => f.wrap(k, label, { req }, <PhoneField id={f.id(k)} code={d[code]} phone={d[k]} onCode={f.set(code)} onPhone={f.set(k)} bad={f.isBad(k)} />);
  return (
    <Shell f={f} title="Create Contact" onClose={onClose} onSave={save}>
      <Sec title="Identity">
        <Grid>
          {f.pick('title', 'Salutation', SALUTATIONS)}
          {f.text('first', 'First name', { req: true, focus: true })}
          {f.text('middle', 'Middle name')}
          {f.text('last', 'Last name', { req: true })}
          {f.text('dob', 'Date of birth', { type: 'date' })}
          {f.pick('gender', 'Gender', GENDERS)}
        </Grid>
      </Sec>
      <Sec title="Role details">
        <Grid two>
          {f.text('role', 'Designation')}
          {f.pick('roleType', 'Role type', ROLE_TYPES)}
          {f.pick('authority', 'Decision authority', AUTHORITY)}
        </Grid>
      </Sec>
      <Sec title="Reach">
        <Grid>
          {mobile('phone', 'code', 'Primary mobile', true)}
          {mobile('phone2', 'code2', 'Secondary mobile')}
          {f.text('landline', 'Landline / clinic number', { mode: 'tel' })}
        </Grid>
        <Grid two>
          {f.text('email', 'Email', { req: true, type: 'email' })}
          {f.pick('channel', 'Preferred contact channel', CHANNELS, { req: true })}
        </Grid>
      </Sec>
      <Sec title="Relationship & status">
        <Grid two>
          {f.pick('strength', 'Relationship strength', STRENGTH)}
          {f.pick('status', 'Status', CON_STATUS)}
        </Grid>
      </Sec>
      <Sec title="Linked account(s)">
        {d.links.map((l, i) => (
          <div key={i} className="lk-r">
            <Field id={'bc-acc' + i} label="Account" req>
              <Pick id={'bc-acc' + i} value={l.account} onChange={setLink(i, 'account')} ph="Select account" opts={accNames().filter((n) => n === l.account || !d.links.some((x) => x.account === n))} bad={f.isBad('links') && !l.account} />
              {f.isBad('links') && !l.account ? <span className="ferr" role="alert">{'Select an account'}</span> : null}
            </Field>
            <Field id={'bc-fr' + i} label="Frequency of visit">
              <Pick id={'bc-fr' + i} value={l.freq} onChange={setLink(i, 'freq')} ph="Select frequency of visit" opts={FREQUENCY} clear />
            </Field>
            {d.links.length > 1
              ? <button type="button" className="btn2" aria-label={'Remove account ' + (i + 1)} title="Remove account" onClick={() => f.set('links')(d.links.filter((_, j) => j !== i))}><Icon name="x" size={14} /></button>
              : <span />}
          </div>
        ))}
        <button type="button" className="fl-a" onClick={() => f.set('links')(d.links.concat([{ account: '', freq: '' }]))}><Icon name="plus" size={12} />{'Add another account'}</button>
      </Sec>
    </Shell>
  );
}

// ---------- lead ----------
export function BdLeadForm({ preset, onClose, onCreate }) {
  const f = useForm('bl', {
    leadName: '', email: '', account: '', contact: '', visit: '', source: 'Manually Created', channel: '', interest: '', status: 'New', priority: 'Medium', due: '',
    assignee: ME, speciality: '', files: [], remarks: '', ...preset
  }, (d) => ({
    leadName: d.leadName.trim() ? '' : 'Enter the lead name', email: !d.email.trim() ? 'Enter the email' : (EMAIL_OK(d.email.trim()) ? '' : 'Enter a valid email'),
    account: d.account ? '' : 'Select an account', contact: d.contact ? '' : 'Select a contact', source: d.source ? '' : 'Select a source',
    channel: d.channel ? '' : 'Select a lead channel or event', status: d.status ? '' : 'Select a status'
  }), (n, k, v, old) => {
    resetOn('contact', 'visit')(n, k, v, old);
    const c = k === 'contact' && conOf(v);
    if (c && !n.email.trim()) n.email = c.email; // only fills an empty email
    if (c && !n.speciality) n.speciality = c.speciality;
    return n;
  });
  const { d } = f, [contact, modal] = useContactPick(f, 'contact', 'Linked contact', true), vis = visitOpts(d.account);
  const save = () => {
    const c = conOf(d.contact);
    const r = Object.assign({}, d, { id: nextId('B2BL-', b2bLeads), createdBy: ME, leadName: d.leadName.trim(), email: d.email.trim(), contact: c.name, contactId: c.id, phone: c.mobile, created: now(), due: day(d.due) });
    b2bLeads.unshift(r); onCreate('Lead ' + r.id + ' created' + (r.assignee ? ' and assigned to ' + r.assignee : ''), r);
  };
  return (
    <Shell f={f} title="Create Lead" onClose={onClose} onSave={save} child={modal}>
      <Sec title="Contact information">
        <Grid>
          {f.text('leadName', 'Lead name', { req: true, focus: true })}
          {f.text('email', 'Email', { req: true, type: 'email' })}
          {f.pick('account', 'Linked account', accNames(), { req: true })}
          {contact}
          {f.pick('visit', 'Linked activity', vis, { disabled: !vis.length, ph: vis.length ? undefined : depPh(d, 'activities') })}
        </Grid>
      </Sec>
      <Sec title="Lead classification">
        <Grid>
          {f.pick('source', 'Source', LEAD_SOURCES, { req: true })}
          {f.pick('channel', 'Lead channel / event', LEAD_CHANNELS, { req: true })}
          {f.pick('interest', 'Interest area', INTERESTS)}
          {f.pick('status', 'Status', LEAD_STATUS, { req: true })}
          {f.pick('priority', 'Priority', PRIORITIES)}
          {f.text('due', 'Due date', { type: 'date' })}
        </Grid>
      </Sec>
      <Sec title="Assignment">
        <Grid>{f.pick('assignee', 'Assign to', ASSIGNEES.map((a) => ({ value: a, label: a === ME ? 'Self' : a })), { ph: 'Unassigned' })}</Grid>
      </Sec>
      <Sec title="Additional details">
        <Grid>
          {f.pick('speciality', 'Speciality (for doctor leads)', SPECIALITY, { ph: 'Select speciality' })}
          <AttachField id="bl-att" files={d.files} onChange={f.set('files')} />
        </Grid>
        {f.area('remarks', 'Remarks')}
      </Sec>
    </Shell>
  );
}

// ---------- deal ----------
export function BdDealForm({ preset, onClose, onCreate }) {
  const f = useForm('bd', {
    name: '', account: '', contact: '', type: '', stage: '', sub: '', unit: '', currency: 'USD', lines: [], value: '', close: '', term: '', prob: '', start: '', expiry: '', contractValue: '',
    assignee: ME, discount: '', approved: false, files: [], remarks: '', ...preset
  }, (d) => ({
    name: d.name.trim() ? '' : 'Enter the deal name', account: d.account ? '' : 'Select an account', type: d.type ? '' : 'Select a deal type', stage: d.stage ? '' : 'Select a deal stage',
    sub: d.sub ? '' : 'Select a deal sub-status', unit: d.unit ? '' : 'Select an operating unit',
    prob: pct(d.prob), discount: pct(d.discount), expiry: d.start && d.expiry && d.expiry <= d.start ? 'Expiry must be after the start date' : ''
  }), (n, k, v, old) => {
    resetOn('contact')(n, k, v, old);
    if (k === 'stage' && !subsFor(v).includes(n.sub)) n.sub = '';
    // Stage and sub-status suggest a win probability until someone types their own.
    if ((k === 'stage' || k === 'sub') && (old.prob === '' || old.prob === probOf(old.stage, old.sub))) n.prob = probOf(n.stage, n.sub);
    return n;
  });
  const { d } = f, [contact, modal] = useContactPick(f, 'contact', 'Primary contact', false), num = (s) => (s === '' ? null : +s);
  const save = () => {
    const c = conOf(d.contact);
    const r = Object.assign({}, d, {
      id: nextId('B2BD-', deals), name: d.name.trim(), contact: c ? c.name : '', value: num(d.value), contractValue: num(d.contractValue), prob: num(d.prob), discount: num(d.discount), term: num(d.term),
      close: day(d.close), start: day(d.start), expiry: day(d.expiry), created: now(), createdBy: ME, valueUsd: toUsd(d.currency, num(d.value)), files: d.files.map((x) => Object.assign({ on: fmtD(TODAY) }, x))
    });
    deals.unshift(r);
    if (r.stage !== 'Closed') accOf(r.account).openDeals += 1;
    onCreate('Deal ' + r.id + ' created for ' + r.account, r);
  };
  return (
    <Shell f={f} title="Create Deal" onClose={onClose} onSave={save} child={modal}>
      <Sec title="Deal information">
        <Grid two>
          {f.text('name', 'Deal name', { req: true, focus: true })}
          {f.pick('account', 'Account', accNames(), { req: true })}
        </Grid>
        <Grid two>
          {f.pick('stage', 'Deal stage', STAGES, { req: true })}
          {f.pick('sub', 'Deal sub-status', subsFor(d.stage), { req: true })}
        </Grid>
        <Grid>
          {f.pick('type', 'Deal type', DEAL_TYPES, { req: true })}
          {f.pick('unit', 'Operating unit', UNITS, { req: true })}
          {contact}
        </Grid>
        {d.type ? <div className="fl-h" style={{ margin: '8px 0 14px' }}>{'The deal type can’t be changed after the deal is created.'}</div> : null}
        <Grid two>{f.multi('lines', 'Service lines covered', SERVICE_LINES, 'Select service lines covered')}</Grid>
      </Sec>
      <Sec title="Contract and commercials">
        <Grid>
          {f.pick('currency', 'Currency', CURRENCIES, { fixed: true })}
          {f.text('value', 'Deal value (' + d.currency + ')', { money: true, mode: 'numeric' })}
          {f.text('contractValue', 'Contract value (' + d.currency + ')', { money: true, mode: 'numeric' })}
          {f.text('close', 'Expected close date', { type: 'date' })}
          <Field id="bd-term" label="Term (months)"><input id="bd-term" className="in" style={{ paddingRight: '12px' }} inputMode="numeric" placeholder="Term (months)" value={d.term} onChange={(e) => f.set('term')(digitsOnly(e.target.value).slice(0, 3))} /></Field>
          {f.text('prob', 'Win probability %', { ph: '0 to 100', mode: 'decimal' })}
          {f.text('start', 'Contract start date', { type: 'date' })}
          {f.text('expiry', 'Contract expiry date', { type: 'date' })}
          {f.pick('assignee', 'Assignee', ASSIGNEES, { fixed: true })}
          {f.text('discount', 'Discount %', { mode: 'decimal' })}
          {f.toggle('approved', 'Discount approved?')}
          <AttachField id="bd-att" files={d.files} onChange={f.set('files')} />
        </Grid>
        {f.area('remarks', 'Remarks')}
      </Sec>
    </Shell>
  );
}

// ---------- activity ----------
// Locations are simulated: they follow the activity's account, so no device permission is asked for.
const placeOf = (acc) => (acc ? acc.area + ', ' + acc.region : 'Al Bateen, Abu Dhabi City') + ', UAE';
function LocationField({ label, place }) {
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!busy) return undefined; const t = setTimeout(() => setBusy(false), 900); return () => clearTimeout(t); }, [busy]);
  return (
    <div className="fl">
      <div className="fl-t"><label>{label}<span className="req" aria-hidden="true">{' *'}</span></label></div>
      <div className="loc">
        <div role="status"><Icon name="pin" size={14} color="#6B7280" />{busy ? 'Getting location…' : place}</div>
        <button type="button" className="ib" aria-label="Refresh location" title="Refresh location" disabled={busy} onClick={() => setBusy(true)}><Icon name="replay" size={16} /></button>
      </div>
    </div>
  );
}

export function BdVisitForm({ preset, onClose, onCreate }) {
  const f = useForm('bv', { account: '', contact: '', assignee: ME, second: [], type: '', deal: '', geofence: true, checkIn: isoLocal(TODAY), ...preset }, (d) => ({
    account: d.account ? '' : 'Select an account', contact: d.contact ? '' : 'Select the contact met', assignee: d.assignee ? '' : 'Select an assignee',
    type: d.type ? '' : 'Select an activity type', checkIn: d.checkIn ? '' : 'Enter the check-in time'
  }), (n, k, v, old) => { if (k === 'assignee') n.second = n.second.filter((x) => x !== v); return resetOn('contact', 'deal')(n, k, v, old); });
  const { d } = f, [contact, modal] = useContactPick(f, 'contact', 'Contact met', true), dls = dealOpts(d.account), acc = accOf(d.account);
  const place = placeOf(acc), canFence = GEO_TYPES.includes(d.type);
  const save = () => {
    const c = conOf(d.contact);
    const r = Object.assign({}, d, { id: nextId('B2BV-', visits), contact: c.name, contactId: c.id, checkIn: new Date(d.checkIn), checkOut: null, outcome: '', outcomeTab: 'Checked in', location: place, geofence: canFence && d.geofence, distance: canFence && d.geofence ? 0.1 : null });
    visits.unshift(r); onCreate('Checked in at ' + r.account + ' (' + r.id + ')', r);
  };
  return (
    <Shell f={f} title="Create Activity" button="Check In" onClose={onClose} onSave={save} child={modal}>
      <Sec title="Activity details">
        <Grid>
          {f.pick('type', 'Activity type', ACTIVITY_TYPES, { req: true })}
          {f.pick('account', 'Account', accNames(), { req: true })}
          {contact}
          {f.pick('assignee', 'Assignee', ASSIGNEES, { req: true })}
          {f.multi('second', 'Secondary assignee(s)', ASSIGNEES.filter((a) => a !== d.assignee), 'Select secondary assignees')}
          {f.pick('deal', 'Linked deal', dls, { disabled: !dls.length, ph: dls.length ? undefined : depPh(d, 'deals') })}
        </Grid>
      </Sec>
      <Sec title="Check-in">
        <Grid two>
          {f.text('checkIn', 'Check-in time', { req: true, type: 'datetime-local' })}
          <LocationField label="Check-in location" place={place} />
          {canFence ? f.toggle('geofence', 'Geofencing', d.geofence ? 'On: checks the distance from the account' : 'Off: the distance is not checked') : null}
        </Grid>
      </Sec>
    </Shell>
  );
}

// Opened from Check out in the activity list. Closes the given activity.
export function BdCheckoutForm({ visit, onClose, onCreate }) {
  const f = useForm('bo', { checkOut: isoLocal(visit.checkIn > TODAY ? visit.checkIn : TODAY), outcome: '', conversion: '', remarks: '', next: '' }, (d) => ({
    checkOut: !d.checkOut ? 'Enter the check-out time' : (d.checkOut < isoLocal(visit.checkIn) ? 'Check-out can’t be before the check-in, ' + fmtDT(visit.checkIn) : ''),
    outcome: d.outcome ? '' : 'Select an outcome', next: d.next.trim() ? '' : 'Enter the next action',
    conversion: d.conversion === '' ? 'Enter a rating from 0 to 100' : pct(d.conversion), remarks: d.remarks.trim() ? '' : 'Enter a brief on the activity'
  }));
  const { d } = f, place = placeOf(accOf(visit.account));
  const save = () => {
    Object.assign(visit, { checkOut: new Date(d.checkOut), outcome: d.outcome, outcomeTab: d.outcome, conversion: +d.conversion, remarks: d.remarks.trim(), nextAction: d.next.trim(), checkOutLocation: place });
    onCreate('Checked out of ' + visit.account + ' (' + visit.id + ')', visit);
  };
  return (
    <Shell f={f} title="Check Out" onClose={onClose} onSave={save}>
      <section>
        <div className="fl-h" style={{ marginBottom: '14px' }}>{visit.type + ' · ' + visit.account + ' · ' + visit.id + ' · Checked in ' + fmtDT(visit.checkIn)}</div>
        <Grid>
          {f.text('checkOut', 'Check-out at', { req: true, type: 'datetime-local' })}
          {f.pick('outcome', 'Outcome', OUTCOMES, { req: true })}
          <LocationField label="Check-out location" place={place} />
        </Grid>
        <Grid two>
          {f.wrap('conversion', 'Probability of conversion to business', { req: true }, (
            <div className="rng">
              <input type="range" min="0" max="100" step="5" aria-label="Probability of conversion slider" value={f.errs.conversion ? 0 : d.conversion} onChange={f.set('conversion')} style={{ '--v': (f.errs.conversion ? 0 : d.conversion) + '%' }} />
              <input id={f.id('conversion')} className={`in ${f.isBad('conversion') ? 'bad' : ''}`} inputMode="numeric" autoComplete="off" placeholder="0 to 100" value={d.conversion} onChange={(e) => f.set('conversion')(digitsOnly(e.target.value).slice(0, 3))} />
              <span>{'%'}</span>
            </div>
          ))}
        </Grid>
        {f.area('remarks', 'Remarks', { req: true, max: 500, ph: 'A brief on the activity: topic of discussion, services promoted' })}
        {f.area('next', 'Next action', { req: true })}
      </section>
    </Shell>
  );
}

// ---------- task ----------
export function BdTaskForm({ preset, onClose, onCreate }) {
  const f = useForm('bt', { name: '', type: '', priority: '', status: '', due: '', assignee: ME, desc: '', account: '', contact: '', deal: '', visit: '', ...preset }, (d) => ({
    name: d.name.trim() ? '' : 'Enter the task name', type: d.type ? '' : 'Select a task type', status: d.status ? '' : 'Select a status',
    account: d.account ? '' : 'Select an account', contact: d.contact ? '' : 'Select a contact'
  }), resetOn('contact', 'deal', 'visit'));
  const { d } = f, [contact, modal] = useContactPick(f, 'contact', 'Linked contact', true), dls = dealOpts(d.account), vis = visitOpts(d.account);
  const save = () => {
    const c = conOf(d.contact);
    const r = Object.assign({}, d, { id: nextId('B2BT-', tasks), createdBy: ME, name: d.name.trim(), desc: d.desc.trim(), contact: c.name.replace(/^(Dr|Mr|Ms|Mrs) /, ''), contactId: c.id, due: day(d.due), created: now(), prioN: { High: 3, Medium: 2, Low: 1 }[d.priority] });
    tasks.unshift(r); onCreate('Task ' + r.id + ' created and assigned to ' + r.assignee, r);
  };
  return (
    <Shell f={f} title="Create Task" onClose={onClose} onSave={save} child={modal}>
      <Sec title="General information">
        <Grid>
          {f.text('name', 'Task name', { req: true, focus: true })}
          {f.pick('type', 'Task type', TASK_TYPES, { req: true })}
          {f.pick('priority', 'Priority', PRIORITIES)}
          {f.pick('status', 'Status', TASK_STATUS, { req: true })}
          {f.text('due', 'Due date', { type: 'date' })}
          {f.pick('assignee', 'Assigned to', ASSIGNEES, { fixed: true })}
        </Grid>
        <Grid two>{f.area('desc', 'Description')}</Grid>
      </Sec>
      <Sec title="Linked records">
        <Grid two>
          {f.pick('account', 'Linked account', accNames(), { req: true })}
          {contact}
          {f.pick('deal', 'Linked deal', dls, { disabled: !dls.length, ph: dls.length ? undefined : depPh(d, 'deals') })}
          {f.pick('visit', 'Linked activity', vis, { disabled: !vis.length, ph: vis.length ? undefined : depPh(d, 'activities') })}
        </Grid>
      </Sec>
    </Shell>
  );
}
