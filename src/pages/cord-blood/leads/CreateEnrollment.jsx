// Create Enrollment modal, opened from a lead. Lead details are pre-filled, and scanning the Emirates ID
// fills the demographics. The scan is simulated: it reads the patient's sample contact record.
import React, { useEffect, useRef, useState } from 'react';
import { EMAIL_OK, Field, Pick } from '../../../components/form.jsx';
import { Icon } from '../../../components/ui.jsx';
import { contacts, GENDERS, NATIONALITIES } from '../../../data/contacts.js';
import { addressOf, SALUTATIONS } from '../../../data/enrollments.js';

export default function CreateEnrollment({ lead, hospitals, assignees, onClose, onCreate }) {
  const [d, setD] = useState({ salutation: '', name: lead.name, eid: lead.emiratesId || '', dob: '', gender: '', nationality: '', address: '', email: lead.email || '',
    banking: lead.banking || '', hospital: lead.hospital || '', edd: lead.edd || '', assignee: assignees.includes(lead.assignee) ? lead.assignee : '' });
  const [scan, setScan] = useState(''); // '' | 'busy' | 'done'
  const [tried, setTried] = useState(false);
  const timer = useRef(null);
  const set = (k) => (v) => setD((x) => Object.assign({}, x, { [k]: v && v.target ? v.target.value : v }));
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [onClose]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const runScan = () => {
    setScan('busy');
    timer.current = setTimeout(() => {
      const c = contacts.find((x) => x.id === lead.contactId) || {};
      setD((x) => Object.assign({}, x, { salutation: c.gender === 'Male' ? 'Mr.' : 'Mrs.', name: c.name || x.name, eid: c.eid || x.eid || '784-1993-4820175-6', dob: c.dob || '1993-05-14', gender: c.gender || 'Female', nationality: c.nationality || 'Emirati', address: addressOf(c) }));
      setScan('done');
    }, 1600);
  };

  const err = {
    salutation: d.salutation ? '' : 'Select a salutation',
    name: d.name.trim() ? '' : 'Enter the full name',
    eid: d.eid.trim() ? '' : 'Enter or scan the Emirates ID',
    address: d.address.trim() ? '' : 'Enter the address',
    email: d.email && !EMAIL_OK(d.email) ? 'Enter a valid email' : '',
    banking: d.banking ? '' : 'Select a banking type',
    hospital: d.hospital ? '' : 'Select a hospital',
    edd: d.edd ? '' : 'Pick the expected delivery date',
    assignee: d.assignee ? '' : 'Select an assignee'
  };
  const bad = Object.keys(err).filter((k) => err[k]);
  const show = (k) => (tried && err[k] ? <span className="ferr" role="alert">{err[k]}</span> : null);
  const isBad = (k) => tried && !!err[k];
  const text = (k, label, req, p) => (
    <Field id={'ce-' + k} label={label} req={req} span={p && p.span}>
      <input id={'ce-' + k} type={(p && p.type) || 'text'} className={`in ${isBad(k) ? 'bad' : ''}`} style={{ paddingRight: '12px' }} placeholder={p && p.ph} value={d[k]} onChange={set(k)} />
      {show(k)}
    </Field>
  );
  const pick = (k, label, req, opts, ph) => (
    <Field id={'ce-' + k} label={label} req={req}><Pick id={'ce-' + k} value={d[k]} onChange={set(k)} ph={ph} opts={opts} bad={isBad(k)} />{show(k)}</Field>
  );
  const submit = (e) => { e.preventDefault(); setTried(true); if (!bad.length && scan !== 'busy') onCreate(Object.assign({}, d, { name: d.name.trim(), eid: d.eid.trim(), address: d.address.trim(), email: d.email.trim() })); };

  return (
    <div className="ov" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="md cl-md" role="dialog" aria-modal="true" aria-labelledby="ce-title" onSubmit={submit} noValidate>
        <div className="cl-hd">
          <div>
            <h2 id="ce-title">{'Create Enrollment'}</h2>
            <span className="meta">{'Linked to lead ' + lead.lid + ' · ' + lead.name}</span>
          </div>
          <button type="button" className="ib" aria-label="Close" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        <div className="cl-bd">
          <section>
            <div className={`eid ${scan}`}>
              <span className="eid-c" aria-hidden="true"><Icon name="contact" size={26} /></span>
              <div style={{ flex: 1, minWidth: 0 }} role="status">
                <b>{scan === 'busy' ? 'Reading Emirates ID…' : (scan === 'done' ? 'Emirates ID scanned' : 'Scan Emirates ID')}</b>
                <span className="meta">{scan === 'done' ? 'Patient details are filled in below. Check them before you create the enrollment.' : 'Fills in the salutation, full name, Emirates ID, date of birth, gender, nationality and address.'}</span>
              </div>
              <button type="button" className={scan === 'done' ? 'btn2' : 'btn'} onClick={runScan} disabled={scan === 'busy'}>{scan === 'done' ? 'Scan again' : 'Scan EID'}</button>
            </div>
          </section>
          <section>
            <h3 className="cl-sec">{'Patient details'}</h3>
            <div className="cl-g">
              {pick('salutation', 'Salutation', true, SALUTATIONS, 'Select salutation')}
              {text('name', 'Full Name', true)}
              {text('eid', 'Emirates ID', true, { ph: '784-XXXX-XXXXXXX-X' })}
              {text('dob', 'Date of Birth', false, { type: 'date' })}
              {pick('gender', 'Gender', false, GENDERS, 'Select gender')}
              {pick('nationality', 'Nationality', false, NATIONALITIES, 'Select nationality')}
              <Field id="ce-ph" label="Phone Number"><input id="ce-ph" className="in" style={{ paddingRight: '12px' }} value={lead.phone} disabled readOnly /></Field>
              {text('email', 'Email', false, { type: 'email', ph: 'name@example.com' })}
              {text('address', 'Address', true, { ph: 'Villa or apartment, street, city' })}
            </div>
          </section>
          <section>
            <h3 className="cl-sec">{'Banking and delivery'}</h3>
            <div className="cl-g">
              {pick('banking', 'Banking Type', true, ['Private', 'Public'], 'Select banking type')}
              {pick('hospital', 'Hospital', true, hospitals, 'Select hospital')}
              {text('edd', 'Expected Delivery Date', true, { type: 'date' })}
              {pick('assignee', 'Assignee', true, assignees, 'Select assignee')}
            </div>
            <div className="hint"><Icon name="pay" size={14} />{'The enrollment starts as Payment pending. Book services from the enrollment next.'}</div>
          </section>
        </div>
        <div className="cl-ft">
          {tried && bad.length ? <span className="ferr" style={{ textAlign: 'center' }}>{'Fill the ' + bad.length + ' highlighted field' + (bad.length > 1 ? 's' : '') + ' to continue.'}</span> : null}
          <button type="submit" className="btn" disabled={scan === 'busy'} style={{ width: '100%', height: '40px' }}>{'Create Enrollment'}</button>
        </div>
      </form>
    </div>
  );
}
