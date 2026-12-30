// Create Lead/Task button of the call pages.
import React, { useState } from 'react';
import { useDismiss, Icon } from '../../../components/ui.jsx';

export default function CreateMenu({ onLead, onTask }) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, setOpen);
  const item = (icon, label, fn) => <li role="menuitem" className="mi" onMouseDown={(e) => { e.preventDefault(); setOpen(false); fn(); }}><Icon name={icon} size={14} />{label}</li>;
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" className="btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="plus" size={14} width={2.4} />{'Create Lead/Task'}</button>
      {open ? <ul role="menu" className="menu" style={{ left: 'auto', minWidth: '160px' }}>{item('userplus', 'Create Lead', onLead)}{item('task', 'Create Task', onTask)}</ul> : null}
    </div>
  );
}
