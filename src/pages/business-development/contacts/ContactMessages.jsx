// Send SMS and Send Email modals for a Business Development contact. Sending is simulated:
// onSent gets the toast text and a history entry; nothing leaves the browser.
import React from 'react';
import { useForm, Shell, Sec, Grid } from '../../../components/bdFormKit.jsx';
import { Icon } from '../../../components/ui.jsx';
import { ME } from '../../../data/bdData.js';

export const FROM_EMAIL = 'maryam.alblooshi@example.com'; // placeholder for the signed-in user's work email

// Placeholder templates. Text in {{ }} is filled in before sending.
const TEMPLATES = [
  { name: 'Meeting reminder', text: 'Dear {{Contact name}}, a reminder of our meeting on {{Date}} at {{Time}}. Please reply if you need to reschedule. {{Sender name}}, Abu Dhabi Biobank' },
  { name: 'Thank you for meeting', text: 'Dear {{Contact name}}, thank you for your time today. We look forward to working with {{Account name}}. {{Sender name}}, Abu Dhabi Biobank' },
  { name: 'Awareness session invitation', text: 'Dear {{Contact name}}, you are invited to our cord blood awareness session at {{Venue}} on {{Date}} at {{Time}}. Abu Dhabi Biobank' },
  { name: 'Proposal follow-up', text: 'Dear {{Contact name}}, we have shared our proposal for {{Account name}}. Please send us your feedback by {{Date}}. {{Sender name}}, Abu Dhabi Biobank' },
  { name: 'Document request', text: 'Dear {{Contact name}}, please share the {{Document name}} for {{Account name}} so we can proceed. {{Sender name}}, Abu Dhabi Biobank' }
];
const PARTS = /(\{\{.+?\}\})/;
const keysOf = (t) => Array.from(new Set((t.text.match(/\{\{(.+?)\}\}/g) || []).map((x) => x.slice(2, -2))));
const fillIn = (text, vals) => text.replace(/\{\{(.+?)\}\}/g, (m, k) => (vals[k] || '').trim() || m);
const short = (s) => (s.length > 160 ? s.slice(0, 157) + '...' : s);

const ReadOnly = ({ label, value }) => (
  <div className="fl"><label>{label}</label><div className="ro">{value}<Icon name="lock" size={14} color="#6B7280" /></div></div>
);

export function SendSms({ contact: c, onClose, onSent }) {
  const known = { 'Contact name': c.name, 'Account name': c.account, 'Sender name': ME };
  const tplOf = (name) => TEMPLATES.find((t) => t.name === name);
  const f = useForm('sms', { tpl: '' }, (d) => {
    const e = { tpl: d.tpl ? '' : 'Select a template' };
    if (d.tpl) keysOf(tplOf(d.tpl)).forEach((k) => { e['v:' + k] = (d['v:' + k] || '').trim() ? '' : 'Enter the ' + k.toLowerCase(); });
    return e;
  }, (n, k, v) => { if (k === 'tpl' && v) keysOf(tplOf(v)).forEach((x) => { if (n['v:' + x] === undefined) n['v:' + x] = known[x] || ''; }); return n; });
  const { d } = f, t = tplOf(d.tpl), vals = t ? Object.fromEntries(keysOf(t).map((k) => [k, d['v:' + k] || ''])) : {}, text = t ? fillIn(t.text, vals) : '';
  const send = () => onSent('SMS sent to ' + c.name, { ti: 'SMS sent', fl: 'Template', fv: t.name, rm: short(text) });
  return (
    <Shell f={f} title="Send SMS" onClose={onClose} onSave={send}>
      <Sec title="Message">
        <Grid two>
          <ReadOnly label="To" value={c.name + ', ' + c.mobile} />
          {f.pick('tpl', 'Template', TEMPLATES.map((x) => x.name), { req: true })}
        </Grid>
      </Sec>
      {t ? (
        <>
          <Sec title="Placeholders">
            <Grid two>{keysOf(t).map((k) => f.text('v:' + k, k, { req: true }))}</Grid>
          </Sec>
          <Sec title="Preview">
            <div className="sms" aria-live="polite">
              {t.text.split(PARTS).map((p, i) => { const k = PARTS.test(p) ? p.slice(2, -2) : ''; return k ? <b key={i} className={vals[k].trim() ? '' : 'mt'}>{vals[k].trim() || k}</b> : <span key={i}>{p}</span>; })}
            </div>
            <div className="fl-h" style={{ marginTop: '6px' }}>{text.length + ' characters'}</div>
          </Sec>
        </>
      ) : null}
    </Shell>
  );
}

export function SendEmail({ contact: c, onClose, onSent }) {
  const f = useForm('eml', { subject: '', body: '' }, (d) => ({ subject: d.subject.trim() ? '' : 'Enter a subject', body: d.body.trim() ? '' : 'Enter the message' }));
  const { d } = f;
  const send = () => onSent('Email sent to ' + c.email, { ti: 'Email sent', fl: 'Subject', fv: d.subject.trim(), rm: short(d.body.trim()) });
  return (
    <Shell f={f} title="Send Email" onClose={onClose} onSave={send}>
      <section>
        <Grid two><ReadOnly label="From" value={FROM_EMAIL} /><ReadOnly label="To" value={c.email} /></Grid>
        <div style={{ height: '14px' }} />
        {f.text('subject', 'Subject', { req: true, focus: true })}
        {f.wrap('body', 'Body', { req: true }, <textarea id="eml-body" className={`in ta ${f.isBad('body') ? 'bad' : ''}`} style={{ height: '220px' }} placeholder="Write your message" value={d.body} onChange={f.set('body')} />)}
      </section>
    </Shell>
  );
}
