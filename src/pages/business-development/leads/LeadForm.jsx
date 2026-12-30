// Create Lead form.
// Saves the record at the top of its list in bdData.js, then calls onCreate(message, record). preset pre-fills fields.
import React from 'react';
import { useForm, resetOn, conOf, visitOpts, nextId, now, day, Shell, Sec, Grid, accNames, depPh } from '../../../components/bdFormKit.jsx';
import { EMAIL_OK } from '../../../components/form.jsx';
import { AttachField } from '../../../components/parts.jsx';
import { ME, b2bLeads, ASSIGNEES, SPECIALITY } from '../../../data/bdData.js';
import { LEAD_SOURCES, LEAD_CHANNELS, INTERESTS, LEAD_STATUS, PRIORITIES } from '../../../data/bdPicklists.js';
import useContactPick from '../contacts/useContactPick.jsx';

export default function BdLeadForm({ preset, onClose, onCreate }) {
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

