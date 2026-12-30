// Create Task modal for Cord Blood Operations > Tasks. Same layout as Create Lead.
// Picking an automated task type pre-fills the role, priority and due date from its rule.
import React, { useEffect, useState } from 'react';
import { Field, Pick } from '../../../components/form.jsx';
import { Icon } from '../../../components/ui.jsx';
import { leadOptions, RULE_OF, ROLES, TASK_TYPES, PRIORITIES } from '../../../data/cbTasksData.js';

const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const TODAY = new Date(2026, 11, 16, 10, 0);

export default function CreateTask({ me, leadId, onClose, onCreate }) {
  const [d, setD] = useState({ type: '', lead: leadId ? leadOptions().find((l) => l.leadId === leadId).label : '', priority: 'Normal', desc: '', role: 'Coordinator', assignee: me, due: '' });
  const [tried, setTried] = useState(false);
  const leads = leadOptions();
  const set = (k) => (v) => setD((x) => {
    const val = v && v.target ? v.target.value : v, n = Object.assign({}, x, { [k]: val });
    if (k === 'type' && RULE_OF[val]) {
      const r = RULE_OF[val], due = new Date(TODAY); due.setDate(due.getDate() + r.due);
      Object.assign(n, { role: r.role, priority: r.priority, due: iso(due) });
      if (!ROLES[r.role].includes(n.assignee)) n.assignee = ROLES[r.role][0];
    }
    if (k === 'role' && !ROLES[val].includes(n.assignee)) n.assignee = ROLES[val][0];
    return n;
  });
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [onClose]);

  const err = {
    type: d.type ? '' : 'Select a task type',
    priority: d.priority ? '' : 'Select a priority',
    lead: d.lead ? '' : 'Select a lead',
    assignee: d.assignee ? '' : 'Select an assignee',
    due: d.due ? '' : 'Pick a due date'
  };
  const bad = Object.keys(err).filter((k) => err[k]);
  const show = (k) => (tried && err[k] ? <span className="ferr" role="alert">{err[k]}</span> : null);
  const submit = (e) => {
    e.preventDefault(); setTried(true); if (bad.length) return;
    const { leadId, leadName, leadCreated } = leads.find((l) => l.label === d.lead);
    onCreate({ type: d.type, priority: d.priority, desc: d.desc.trim(), leadId, leadName, leadCreated, role: d.role, assignee: d.assignee, due: d.due });
  };
  const rule = RULE_OF[d.type];

  return (
    <div className="ov" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="md cl-md" role="dialog" aria-modal="true" aria-labelledby="ct-title" onSubmit={submit} noValidate>
        <div className="cl-hd">
          <h2 id="ct-title">{'Create Task'}</h2>
          <button type="button" className="ib" aria-label="Close" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        <div className="cl-bd">
          <section>
            <h3 className="cl-sec">{'Task details'}</h3>
            <div className="cl-g">
              <Field id="ct-type" label="Task Type" req>
                <Pick id="ct-type" value={d.type} onChange={set('type')} ph="Select task type" opts={TASK_TYPES} bad={tried && !!err.type} />
                {show('type')}
              </Field>
              <Field id="ct-l" label="Related To" req span={2}>
                <Pick id="ct-l" value={d.lead} onChange={set('lead')} ph="Select lead" opts={leads.map((l) => l.label)} bad={tried && !!err.lead} />
                {show('lead')}
              </Field>
              <Field id="ct-p" label="Priority" req>
                <Pick id="ct-p" value={d.priority} onChange={set('priority')} ph="Select priority" opts={PRIORITIES} bad={tried && !!err.priority} />
                {show('priority')}
              </Field>
              <Field id="ct-d" label="Description" span={2}>
                <textarea id="ct-d" className="in ta" placeholder="Add context for the assignee (optional)" value={d.desc} onChange={set('desc')} />
              </Field>
            </div>
            {rule ? (
              <div className="hint"><Icon name="task" size={14} />{'Usually raised automatically when: ' + rule.trigger + '. Role, priority and due date were filled from that rule.'}</div>
            ) : null}
          </section>
          <section>
            <h3 className="cl-sec">{'Assignment'}</h3>
            <div className="cl-g">
              <Field id="ct-role" label="Assigned Role">
                <Pick id="ct-role" value={d.role} onChange={set('role')} ph="Select role" opts={Object.keys(ROLES)} />
              </Field>
              <Field id="ct-as" label="Assignee" req>
                <Pick id="ct-as" value={d.assignee} onChange={set('assignee')} ph="Select assignee" opts={ROLES[d.role]} bad={tried && !!err.assignee} />
                {show('assignee')}
              </Field>
              <Field id="ct-due" label="Due Date" req>
                <input id="ct-due" type="date" className={`in ${tried && err.due ? 'bad' : ''}`} style={{ paddingRight: '12px' }} value={d.due} onChange={set('due')} />
                {show('due')}
              </Field>
            </div>
          </section>
        </div>
        <div className="cl-ft">
          {tried && bad.length ? <span className="ferr" style={{ textAlign: 'center' }}>{'Fill the ' + bad.length + ' highlighted field' + (bad.length > 1 ? 's' : '') + ' to continue.'}</span> : null}
          <button type="submit" className="btn" style={{ width: '100%', justifyContent: 'center', height: '40px' }}>{'Create Task'}</button>
        </div>
      </form>
    </div>
  );
}
