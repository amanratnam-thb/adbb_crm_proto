// Create Task form.
// Saves the record at the top of its list in bdData.js, then calls onCreate(message, record). preset pre-fills fields.
import React from 'react';
import { useForm, resetOn, dealOpts, visitOpts, conOf, nextId, day, now, Shell, Sec, Grid, accNames, depPh } from '../../../components/bdFormKit.jsx';
import { ME, tasks, ASSIGNEES } from '../../../data/bdData.js';
import { TASK_TYPES, PRIORITIES, TASK_STATUS } from '../../../data/bdPicklists.js';
import useContactPick from '../contacts/useContactPick.jsx';

export default function BdTaskForm({ preset, onClose, onCreate }) {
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
