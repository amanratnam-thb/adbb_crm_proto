// Contact details (Business Development): demographics with Send SMS / Send Email, details, linked accounts,
// contact history and the Update Contact panel.
import React, { useRef, useState } from 'react';
import { Icon } from './ui.jsx';
import { Field, Pick, PhoneField, EMAIL_OK } from './form.jsx';
import { InfoCard, SideCard, AuditTrail, Tabs } from './parts.jsx';
import { useForm, accNames, SALUTATIONS, GENDERS, ROLE_TYPES, AUTHORITY, CHANNELS, STRENGTH, CON_STATUS, FREQUENCY } from './bdForms.jsx';
import { SendSms, SendEmail } from './ContactMessages.jsx';
import { localDigits, maskPhone } from './phone.js';
import { ME, TODAY, SPECIALITY, accounts, visits, renameContact, fmtD, fmtDT } from './bdData.js';

const TABS = [['details', 'Details'], ['accounts', 'Linked Accounts']];
const or = (v) => v || '—';
const dob = (s) => (s ? fmtD(new Date(s + 'T00:00')) : '—');
const activitiesOf = (c) => visits.filter((v) => (v.contactId ? v.contactId === c.id : v.contact === c.name && c.accounts.includes(v.account)));
// Newest first: updates and messages, then activities with this contact, down to its creation.
const eventsOf = (c) => (c.history || []).concat(
  activitiesOf(c).map((v) => ({ at: v.checkIn, by: v.assignee, ti: v.type + ' at ' + v.account, fl: 'Outcome', fv: v.outcome || 'Checked in', rm: v.remarks || 'No remarks', contacted: true })),
  { at: c.created, by: c.createdBy || c.assignee, ti: 'Contact created', rm: 'No remarks' }
).sort((a, b) => b.at - a.at);
const show = (e, i) => ({ d: fmtD(e.at), t: fmtDT(e.at).slice(fmtD(e.at).length + 1), by: e.by, ti: e.ti, fl: e.fl, fv: e.fv, rm: e.rm, top: i ? '' : 'top' });
// Stored numbers are masked, so the form shows the masked number and only checks it once it is changed.
const split = (m) => (m ? [m.split(' ')[0], m.slice(m.indexOf(' ') + 1)] : ['+971', '']);

export default function ContactDetail({ contact: c, back, toast, openRec, startTab }) {
  const [tab, setTab] = useState(startTab || 'details');
  const [modal, setModal] = useState('');
  const [savedD, setSavedD] = useState(null);
  const panel = useRef(null);
  const m1 = split(c.mobile), m2 = split(c.mobile2);
  const phoneErr = (now, was, req) => { const [code, n] = now; if (now.join(' ') === was.join(' ')) return ''; const x = localDigits(n, code); return x.length >= 8 || (!x && !req) ? '' : (x ? 'Enter a valid mobile number' : 'Enter the mobile number'); };
  const f = useForm('cu', {
    title: c.title || '', first: c.first, middle: c.middle || '', last: c.last, dob: c.dob || '', gender: c.gender || '', role: c.role || '', roleType: c.roleType || '', speciality: c.speciality || '',
    authority: c.authority || '', kol: !!c.kol, qualifications: c.qualifications || '', code: m1[0], phone: m1[1], code2: m2[0], phone2: m2[1], landline: c.landline || '', email: c.email || '',
    channel: c.channel || '', strength: c.strength || '', status: c.status || '', links: c.links
  }, (d) => ({
    first: d.first.trim() ? '' : 'Enter the first name', last: d.last.trim() ? '' : 'Enter the last name',
    phone: phoneErr([d.code, d.phone], m1, true), phone2: phoneErr([d.code2, d.phone2], m2, false),
    email: d.email.trim() ? (EMAIL_OK(d.email.trim()) ? '' : 'Enter a valid email') : (c.email ? 'Enter the email' : ''), channel: d.channel ? '' : 'Select a preferred contact channel',
    links: d.links.every((l) => l.account) ? '' : 'Select an account'
  }));
  const { d } = f, events = eventsOf(c), last = events.find((e) => e.contacted);
  const log = (list) => { c.history = list.map((e) => Object.assign({ at: new Date(TODAY), by: ME }, e)).concat(c.history || []); };

  const save = () => {
    f.setTried(true);
    if (f.bad.length) { setTimeout(() => { const el = panel.current.querySelector('.bad'); if (el) el.scrollIntoView({ block: 'center' }); }); return; }
    const num = (code, n, was, old) => (code + ' ' + n === was.join(' ') ? old || '' : (localDigits(n, code) ? maskPhone(code, localDigits(n, code)) : ''));
    const accs = d.links.map((l) => l.account), acc = accounts.find((a) => a.name === accs[0]);
    const next = {
      title: d.title, first: d.first.trim(), middle: d.middle.trim(), last: d.last.trim(), dob: d.dob, gender: d.gender, role: d.role.trim() || d.roleType, roleType: d.roleType, speciality: d.speciality,
      authority: d.authority, kol: d.kol, qualifications: d.qualifications.trim(), mobile: num(d.code, d.phone, m1, c.mobile), mobile2: num(d.code2, d.phone2, m2, c.mobile2), landline: d.landline.trim(),
      email: d.email.trim(), channel: d.channel, strength: d.strength, status: d.status, links: d.links, accounts: accs, account: accs[0], accountArea: acc.area + ', ' + acc.region
    };
    next.name = [next.title, next.first, next.middle, next.last].filter(Boolean).join(' ');
    const view = (x) => [['Name', x.name], ['Date of birth', dob(x.dob)], ['Gender', x.gender], ['Designation', x.role], ['Role type', x.roleType], ['Speciality', x.speciality], ['Decision authority', x.authority], ['KOL', x.kol ? 'Yes' : 'No'],
      ['Qualifications', x.qualifications], ['Primary mobile', x.mobile], ['Secondary mobile', x.mobile2], ['Landline', x.landline], ['Email', x.email], ['Preferred channel', x.channel], ['Relationship strength', x.strength], ['Status', x.status],
      ['Linked accounts', x.links.map((l) => l.account + (l.freq ? ' (' + l.freq + ')' : '')).join(', ')]];
    const was = view(c);
    log(view(next).map(([k, v], i) => [k, or(was[i][1]), or(v)]).filter(([, a, b]) => a !== b).map(([k, a, b]) => ({ ti: 'Contact updated', fl: k, fv: a + ' → ' + b, rm: 'Updated from the contact page' })));
    renameContact(c, next.name);
    Object.assign(c, next);
    const [p1, p2] = [split(next.mobile), split(next.mobile2)], n = Object.assign({}, d, { role: next.role, code: p1[0], phone: p1[1], code2: p2[0], phone2: p2[1] });
    f.setD(n); f.setTried(false); setSavedD(n);
  };
  const sent = (msg, e) => { log([Object.assign({ contacted: true }, e)]); setModal(''); toast(msg); };
  const copy = () => { if (navigator.clipboard) navigator.clipboard.writeText(c.mobile).then(() => toast('Mobile number copied'), () => toast('The number could not be copied')); };
  const setLink = (i, k) => (v) => f.set('links')(d.links.map((l, j) => (j === i ? Object.assign({}, l, { [k]: v }) : l)));
  const mobile = (k, code, label, req) => f.wrap(k, label, { req }, <PhoneField id={f.id(k)} code={d[code]} phone={d[k]} onCode={f.set(code)} onPhone={f.set(k)} bad={f.isBad(k)} />);
  const head = (t) => <h3 className="cl-sec" style={{ margin: '4px 0 -4px' }}>{t}</h3>;

  return (
    <>
      <div className="dl-h">
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
          <button aria-label="Back to contacts" className="dl-b" onClick={back}><Icon name="left" size={22} /></button>
          <h1 className="h1">{c.name}</h1>
          {c.status ? <span className={`pill ${c.status === 'Active' ? 'p-con' : 'p-inv'}`}>{c.status}</span> : null}
        </div>
      </div>
      <div className="dt" style={{ padding: '16px 24px 32px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div className="dt-l" style={{ flex: '1 1 270px', minWidth: 0 }}>
          <SideCard title="Demographics" rows={[
            ['Full Name', c.name],
            ['Mobile', <span className="num" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>{c.mobile}<button type="button" className="cpy" aria-label="Copy mobile number" title="Copy" onClick={copy}><Icon name="copy" size={14} /></button></span>],
            ['Email', or(c.email), true], ['Role', or(c.role)], ['Gender', or(c.gender)], ['Date of Birth', dob(c.dob)], ['Preferred Channel', or(c.channel)], ['Relationship', or(c.strength)]
          ]}>
            <div className="sc-f">
              <button type="button" className="btn2" onClick={() => setModal('sms')}><Icon name="message" size={14} />{'Send SMS'}</button>
              <button type="button" className="btn2" disabled={!c.email} title={c.email ? undefined : 'Add an email address first'} onClick={() => setModal('email')}><Icon name="mail" size={14} />{'Send Email'}</button>
            </div>
          </SideCard>
        </div>
        <div style={{ flex: '999 1 640px', minWidth: 0, boxSizing: 'border-box', background: '#fff', border: '1px solid #E5E7EB', borderRadius: '6px' }}>
          <Tabs tabs={TABS} value={tab} onChange={setTab} label="Contact sections" />
          {tab === 'accounts' ? (
            <div className="dt-b" style={{ padding: '20px' }}>
              <div style={{ border: '1px solid #E5E7EB', borderRadius: '8px', overflowX: 'auto' }}>
                <table className="t" style={{ minWidth: '720px' }}>
                  <thead><tr>{['Account', 'Type', 'Status', 'Region', 'Assignee', 'Frequency of visit'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                  <tbody>
                    {c.links.map((l) => { const a = accounts.find((x) => x.name === l.account) || {}; return (
                      <tr key={l.account}><td><button type="button" className="lnk" onClick={() => openRec(a.id, 'accounts', 'accounts')}>{l.account}</button><span className="meta">{a.id}</span></td><td>{or(a.type)}</td><td>{or(a.status)}</td><td>{a.area + ', ' + a.region}</td><td>{or(a.assignee)}</td><td>{or(l.freq)}</td></tr>
                    ); })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="dt-b" style={{ padding: '20px', display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <div className="dt-m" style={{ flex: '999 1 340px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <InfoCard title="Contact Information" cols={[[
                  ['Contact ID', <span className="num">{c.id}</span>], ['Last Contacted', last ? fmtDT(last.at) : '—'], ['Status', c.status ? <span className={`pill ${c.status === 'Active' ? 'p-con' : 'p-inv'}`}>{c.status}</span> : '—'],
                  ['Role Type', or(c.roleType)], ['Speciality', or(c.speciality)], ['Qualifications', or(c.qualifications)], ['Decision Authority', or(c.authority)], ['Is KOL', c.kol ? 'Yes' : 'No'],
                  ['Secondary Mobile', or(c.mobile2)], ['Landline', or(c.landline)], ['Contact Owner', or(c.assignee)]
                ]]} />
                <AuditTrail title="Contact History" history={events.map(show)} />
              </div>
              <div className="dt-p" ref={panel} style={{ flex: '1 1 270px', minWidth: 0, border: '1px solid #E5E7EB', borderRadius: '8px' }}>
                <div style={{ padding: '18px 22px', background: '#EAF8FC', fontSize: '15px', fontWeight: 600, borderRadius: '8px 8px 0 0' }}>{'Update Contact'}</div>
                <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  {head('Identity')}
                  {f.pick('title', 'Salutation', SALUTATIONS)}
                  {f.text('first', 'First Name', { req: true })}
                  {f.text('middle', 'Middle Name')}
                  {f.text('last', 'Last Name', { req: true })}
                  {f.text('dob', 'Date of Birth', { type: 'date' })}
                  {f.pick('gender', 'Gender', GENDERS)}
                  {head('Role details')}
                  {f.text('role', 'Designation')}
                  {f.pick('roleType', 'Role Type', ROLE_TYPES)}
                  {f.pick('speciality', 'Speciality', SPECIALITY)}
                  {f.text('qualifications', 'Qualifications')}
                  {f.pick('authority', 'Decision Authority', AUTHORITY)}
                  {f.toggle('kol', 'Is KOL (Key Opinion Leader)')}
                  {head('Reach')}
                  {mobile('phone', 'code', 'Primary Mobile', true)}
                  {mobile('phone2', 'code2', 'Secondary Mobile')}
                  {f.text('landline', 'Landline / Clinic Number', { mode: 'tel' })}
                  {f.text('email', 'Email', { req: !!c.email, type: 'email' })}
                  {f.pick('channel', 'Preferred Contact Channel', CHANNELS, { req: true })}
                  {head('Relationship & status')}
                  {f.pick('strength', 'Relationship Strength', STRENGTH)}
                  {f.pick('status', 'Status', CON_STATUS)}
                  {head('Linked accounts')}
                  {d.links.map((l, i) => (
                    <div key={i} className="lk-b">
                      <Field id={'cu-acc' + i} label="Account" req action={d.links.length > 1 ? <button type="button" className="fl-a" onClick={() => f.set('links')(d.links.filter((_, j) => j !== i))}>{'Remove'}</button> : null}>
                        <Pick id={'cu-acc' + i} value={l.account} onChange={setLink(i, 'account')} ph="Select account" opts={accNames().filter((n) => n === l.account || !d.links.some((x) => x.account === n))} bad={f.isBad('links') && !l.account} />
                        {f.isBad('links') && !l.account ? <span className="ferr" role="alert">{'Select an account'}</span> : null}
                      </Field>
                      <Field id={'cu-fr' + i} label="Frequency of Visit"><Pick id={'cu-fr' + i} value={l.freq} onChange={setLink(i, 'freq')} ph="Select frequency" opts={FREQUENCY} clear /></Field>
                    </div>
                  ))}
                  <button type="button" className="fl-a" onClick={() => f.set('links')(d.links.concat([{ account: '', freq: '' }]))}><Icon name="plus" size={12} />{'Add another account'}</button>
                </div>
                <div style={{ padding: '20px 22px 24px', borderTop: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <button type="button" className="btn" onClick={save} style={{ height: '48px', fontSize: '15px' }}>{'Update Contact'}</button>
                  {savedD === d ? <span style={{ fontSize: '12px', color: '#047857', textAlign: 'center' }} role="status">{'Contact updated. The change is in the Contact History.'}</span> : null}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      {modal === 'sms' ? <SendSms contact={c} onClose={() => setModal('')} onSent={sent} /> : null}
      {modal === 'email' ? <SendEmail contact={c} onClose={() => setModal('')} onSent={sent} /> : null}
    </>
  );
}
