// Create Contact form.
// Saves the record at the top of its list in bdData.js, then calls onCreate(message, record). preset pre-fills fields.
import React from 'react';
import { useForm, accOf, nextId, now, Shell, Sec, Grid, accNames } from '../../../components/bdFormKit.jsx';
import { EMAIL_OK, PhoneField, Field, Pick } from '../../../components/form.jsx';
import { Icon } from '../../../components/ui.jsx';
import { contacts, ME } from '../../../data/bdData.js';
import { SALUTATIONS, GENDERS, ROLE_TYPES, AUTHORITY, CHANNELS, STRENGTH, CON_STATUS, FREQUENCY } from '../../../data/bdPicklists.js';
import { localDigits, maskPhone } from '../../../data/phone.js';

export default function BdContactForm({ preset, onClose, onCreate }) {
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

