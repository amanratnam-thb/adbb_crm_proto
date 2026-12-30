// Create Contact modal. Used by the Contacts module and from inside Create Lead (phone pre-filled).
// Saves to the shared contacts list and hands the new contact to onCreate.
import React, { useEffect, useState } from 'react';
import { EMAIL_OK, Field, PhoneField, Pick } from '../../../components/form.jsx';
import { Icon } from '../../../components/ui.jsx';
import { contactsByPhone, addContact, GENDERS, NATIONALITIES, CITY } from '../../../data/contacts.js';
import { localDigits } from '../../../data/phone.js';

export default function CreateContact({ initial, onClose, onCreate }) {
  const [d, setD] = useState(Object.assign({ code: '+971', phone: '', name: '', eid: '', gender: '', dob: '', nationality: '', email: '', city: '', mrn: '' }, initial));
  const [tried, setTried] = useState(false);
  const set = (k) => (v) => setD((x) => Object.assign({}, x, { [k]: v && v.target ? v.target.value : v }));
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [onClose]);

  const digits = localDigits(d.phone, d.code);
  const same = digits.length >= 8 ? contactsByPhone(d.code, digits) : [];
  const err = {
    phone: digits.length < 8 ? (digits ? 'Enter a valid phone number' : 'Enter a phone number') : '',
    name: d.name.trim() ? '' : 'Enter the full name',
    email: d.email && !EMAIL_OK(d.email) ? 'Enter a valid email' : ''
  };
  const bad = Object.keys(err).filter((k) => err[k]);
  const show = (k) => (tried && err[k] ? <span className="ferr" role="alert">{err[k]}</span> : null);
  const submit = (e) => {
    e.preventDefault(); setTried(true); if (bad.length) return;
    const { phone, ...rest } = d;
    onCreate(addContact(Object.assign(rest, { digits, name: d.name.trim(), eid: d.eid.trim(), email: d.email.trim(), mrn: d.mrn.trim() })));
  };
  const text = (k, ph, type) => <input id={'cc-' + k} type={type} className={`in ${tried && err[k] ? 'bad' : ''}`} style={{ paddingRight: '12px' }} placeholder={ph} value={d[k]} onChange={set(k)} />;

  return (
    <div className="ov" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="md cl-md" style={{ maxWidth: '860px' }} role="dialog" aria-modal="true" aria-labelledby="cc-title" onSubmit={submit} noValidate>
        <div className="cl-hd">
          <h2 id="cc-title">{'Create Contact'}</h2>
          <button type="button" className="ib" aria-label="Close" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        <div className="cl-bd">
          <section>
            <div className="cl-g">
              <Field id="cc-phone" label="Phone Number" req>
                <PhoneField id="cc-phone" code={d.code} phone={d.phone} onCode={set('code')} onPhone={set('phone')} bad={tried && !!err.phone} autoFocus={!d.phone} />
                {show('phone')}
              </Field>
              <Field id="cc-name" label="Full Name" req>{text('name', 'Enter full name')}{show('name')}</Field>
              <Field id="cc-eid" label="Emirates ID">{text('eid', '784-XXXX-XXXXXXX-X')}</Field>
              <Field id="cc-gender" label="Gender"><Pick id="cc-gender" value={d.gender} onChange={set('gender')} ph="Select gender" opts={GENDERS} /></Field>
              <Field id="cc-dob" label="Date of Birth">{text('dob', '', 'date')}</Field>
              <Field id="cc-nat" label="Nationality"><Pick id="cc-nat" value={d.nationality} onChange={set('nationality')} ph="Select nationality" opts={NATIONALITIES} /></Field>
              <Field id="cc-email" label="Email">{text('email', 'name@example.com', 'email')}{show('email')}</Field>
              <Field id="cc-city" label="City"><Pick id="cc-city" value={d.city} onChange={set('city')} ph="Select city" opts={Object.keys(CITY)} /></Field>
              <Field id="cc-mrn" label="MRN">{text('mrn', 'If already registered')}</Field>
            </div>
            {same.length ? <div className="hint" role="status"><Icon name="contact" size={14} />{'Already on this number: ' + same.map((c) => c.name).join(', ') + '.'}</div> : null}
          </section>
        </div>
        <div className="cl-ft"><button type="submit" className="btn" style={{ width: '100%', height: '40px' }}>{'Create Contact'}</button></div>
      </form>
    </div>
  );
}
