// Create Lead modal for the Cord Blood Leads list. Owns its own draft state; calls onCreate(data) on submit.
import React, { useEffect, useState } from 'react';
import { EMAIL_OK, Field, PhoneField, Pick } from '../../../components/form.jsx';
import { Icon } from '../../../components/ui.jsx';
import { contactsByPhone, contacts, duplicateLeads } from '../../../data/contacts.js';
import { localDigits } from '../../../data/phone.js';
import CreateContact from '../contacts/CreateContact.jsx';

const LANGS = ['English', 'Arabic', 'Hindi', 'Urdu', 'Malayalam', 'Tagalog'];
const PRIOS = ['High', 'Medium', 'Low'];

// Warning only: never blocks Create Lead.
function Duplicates({ leads, onOpen }) {
  return (
    <div role="status">
      {leads.length ? (
        <div className="dup">
          <div className="dup-h">{leads.length + ' Potential Duplicate leads found on this phone number'}</div>
          <table className="dup-t">
            <thead><tr>{['Lead ID', 'Patient name', 'Emirates ID', 'Created on', 'Last updated on', 'Status'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id}>
                  <td><button type="button" className="lk2 num" style={{ padding: 0 }} aria-label={'Open lead ' + l.lid} onClick={() => onOpen(l.id)}>{l.lid}</button></td>
                  <td><b>{l.name}</b></td>
                  <td className="num">{l.emiratesId || '—'}</td>
                  <td>{l.created.split(',')[0]}</td>
                  <td>{l.upd.split(',')[0]}</td>
                  <td><span className={`pill ${l.cls}`}>{l.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

export default function CreateLead({ hospitals, sources, subs, assignees, leadById, patient, me, hidden, onOpenLead, onClose, onCreate }) {
  const [d, setD] = useState({ code: patient ? patient.code : '+971', phone: patient ? patient.digits : '', contactId: patient ? patient.id : '', email: patient ? patient.email : '', eid: patient ? patient.eid : '', lang: 'English', banking: '', hospital: '', edd: '', source: '', status: 'New', subStatus: '', assignee: me, priority: '' });
  const [tried, setTried] = useState(false);
  const [searched, setSearched] = useState(!!patient);
  const [adding, setAdding] = useState(false);
  // Changing the status clears the sub-status, since each status has its own list.
  const set = (k) => (v) => setD((x) => Object.assign({}, x, { [k]: v && v.target ? v.target.value : v }, k === 'status' ? { subStatus: '' } : null));
  useEffect(() => { const k = (e) => { if (e.key === 'Escape' && !adding && !hidden) onClose(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [onClose, adding, hidden]);

  const digits = localDigits(d.phone, d.code);
  const found = searched ? contactsByPhone(d.code, digits) : [];
  const chosen = contacts.find((c) => c.id === d.contactId);
  // A different patient or number drops the details that came from the previous patient.
  const fill = (c) => ({ contactId: c ? c.id : '', eid: c ? c.eid : '', email: c ? c.email : '' });
  const setPhone = (k) => (v) => { setSearched(false); setD((x) => Object.assign({}, x, { [k]: v }, x.contactId ? fill(null) : null)); };
  const choose = (id) => setD((x) => Object.assign({}, x, fill(contacts.find((c) => c.id === id))));
  const onContact = (c) => { setAdding(false); setSearched(true); setD((x) => Object.assign({}, x, { code: c.code, phone: c.digits }, fill(c))); };
  const dups = chosen ? duplicateLeads(chosen).map(leadById) : [];
  const err = {
    phone: !digits ? 'Enter a phone number' : (digits.length < 8 ? 'Enter a valid phone number' : ''),
    contactId: d.contactId ? '' : (searched ? 'Select a patient or create a contact' : 'Search the phone number, then select a patient'),
    email: d.email && !EMAIL_OK(d.email) ? 'Enter a valid email' : '',
    source: d.source ? '' : 'Select a lead source',
    status: d.status ? '' : 'Select a lead status',
    subStatus: d.subStatus ? '' : 'Select a lead sub-status',
    priority: d.priority ? '' : 'Select a priority'
  };
  const bad = Object.keys(err).filter((k) => err[k]);
  const show = (k) => (tried && err[k] ? <span className="ferr" role="alert">{err[k]}</span> : null);
  const submit = (e) => { e.preventDefault(); setTried(true); if (!bad.length) onCreate(Object.assign({}, d, { digits, name: chosen.name, mrn: chosen.mrn })); };

  return (
    <>
    <div className="ov" style={hidden ? { display: 'none' } : null} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="md cl-md" role="dialog" aria-modal="true" aria-labelledby="cl-title" onSubmit={submit} noValidate>
        <div className="cl-hd">
          <h2 id="cl-title">{'Create Lead'}</h2>
          <button type="button" className="ib" aria-label="Close" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        <div className="cl-bd">
          <section>
            <h3 className="cl-sec">{'Patient details'}</h3>
            <div className="cl-g">
              <Field id="cl-ph" label="Phone Number" req>
                <PhoneField id="cl-ph" code={d.code} phone={d.phone} onCode={setPhone('code')} onPhone={setPhone('phone')} bad={tried && !!err.phone}
                  onSearch={() => setSearched(true)} canSearch={digits.length >= 8} autoFocus={!patient} />
                {show('phone')}
              </Field>
              <Field id="cl-eid" label="Emirates ID">
                <input id="cl-eid" className="in" style={{ paddingRight: '12px' }} placeholder="784-XXXX-XXXXXXX-X" value={d.eid} onChange={set('eid')} />
              </Field>
              <Field id="cl-pt" label="Select Patient" req action={<button type="button" className="fl-a" onClick={() => setAdding(true)}><Icon name="plus" size={12} />{'Create contact'}</button>}>
                <Pick id="cl-pt" value={d.contactId} onChange={choose} ph={!searched ? 'Search a phone number first' : (found.length ? 'Select patient' : 'No patients on this number')}
                  opts={found.map((c) => ({ value: c.id, label: c.name + (c.mrn ? ' · ' + c.mrn : '') }))} disabled={!found.length} bad={tried && !!err.contactId} />
                {show('contactId') || (searched ? (
                  <span className="fl-h" role="status">{found.length ? found.length + (found.length === 1 ? ' patient' : ' patients') + ' found on this number' : 'Create a contact to continue'}</span>
                ) : null)}
              </Field>
            </div>
            <Duplicates leads={dups} onOpen={onOpenLead} />
          </section>
          <section>
            <h3 className="cl-sec">{'Other details'}</h3>
            <div className="cl-g">
              <Field id="cl-em" label="Email">
                <input id="cl-em" type="email" className={`in ${tried && err.email ? 'bad' : ''}`} style={{ paddingRight: '12px' }} placeholder="name@example.com" value={d.email} onChange={set('email')} />
                {show('email')}
              </Field>
              <Field id="cl-lang" label="Preferred Language">
                <Pick id="cl-lang" value={d.lang} onChange={set('lang')} ph="Select language" opts={LANGS} />
              </Field>
              <Field id="cl-lt" label="Lead Type">
                <Pick id="cl-lt" value="Cord Blood Bank" onChange={() => {}} ph="" opts={['Cord Blood Bank']} locked />
              </Field>
            </div>
          </section>
          <section>
            <h3 className="cl-sec">{'Clinical'}</h3>
            <div className="cl-g">
              <Field id="cl-bt" label="Banking Type">
                <Pick id="cl-bt" value={d.banking} onChange={set('banking')} ph="Select banking type" opts={['Private', 'Public']} />
              </Field>
              <Field id="cl-h" label="Hospital">
                <Pick id="cl-h" value={d.hospital} onChange={set('hospital')} ph="Select hospital" opts={hospitals} />
              </Field>
              <Field id="cl-edd" label="Expected Delivery Date">
                <input id="cl-edd" type="date" className="in" style={{ paddingRight: '12px' }} value={d.edd} onChange={set('edd')} />
              </Field>
            </div>
          </section>
          <section>
            <h3 className="cl-sec">{'Pipeline'}</h3>
            <div className="cl-g">
              <Field id="cl-src" label="Lead Source" req>
                <Pick id="cl-src" value={d.source} onChange={set('source')} bad={tried && !!err.source} ph="Select source" opts={sources} />
                {show('source')}
              </Field>
              <Field id="cl-st" label="Lead Status" req>
                <Pick id="cl-st" value={d.status} onChange={set('status')} bad={tried && !!err.status} ph="Select status" opts={Object.keys(subs)} />
                {show('status')}
              </Field>
              <Field id="cl-sub" label="Lead Sub-status" req>
                <Pick id="cl-sub" value={d.subStatus} onChange={set('subStatus')} bad={tried && !!err.subStatus} ph="Select sub-status" opts={subs[d.status] || []} />
                {show('subStatus')}
              </Field>
              <Field id="cl-as" label="Assigned To">
                <Pick id="cl-as" value={d.assignee} onChange={set('assignee')} ph="Unassigned" opts={assignees} />
              </Field>
              <Field id="cl-pr" label="Priority" req>
                <Pick id="cl-pr" value={d.priority} onChange={set('priority')} bad={tried && !!err.priority} ph="Select priority" opts={PRIOS} />
                {show('priority')}
              </Field>
            </div>
          </section>
        </div>
        <div className="cl-ft">
          {tried && bad.length ? <span className="ferr" style={{ textAlign: 'center' }}>{'Fill the ' + bad.length + ' highlighted field' + (bad.length > 1 ? 's' : '') + ' to continue.'}</span> : null}
          <button type="submit" className="btn" style={{ width: '100%', justifyContent: 'center', height: '40px' }}>{'Create Lead'}</button>
        </div>
      </form>
    </div>
    {adding ? <CreateContact initial={{ code: d.code, phone: d.phone, eid: d.contactId ? '' : d.eid }} onClose={() => setAdding(false)} onCreate={onContact} /> : null}
    </>
  );
}
