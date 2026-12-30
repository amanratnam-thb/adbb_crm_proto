import React, { useState } from 'react';
import { Icon } from '../../../components/ui.jsx';
import { contactsOf } from '../../../data/bdData.js';
import BdContactForm from './ContactForm.jsx';

// Contact picker that follows the chosen account, with a shortcut to add a contact to it.
export default function useContactPick(f, key, label, req) {
  const [adding, setAdding] = useState(false);
  const acc = f.d.account, list = acc ? contactsOf({ name: acc }) : [];
  const field = f.pick(key, label, list.map((c) => ({ value: c.id, label: c.name + (c.role ? ' · ' + c.role : '') })), {
    req, disabled: !list.length, ph: !acc ? 'Select an account first' : (list.length ? undefined : 'No contacts on this account'),
    action: acc ? <button type="button" className="fl-a" onClick={() => setAdding(true)}><Icon name="plus" size={12} />{'Create contact'}</button> : null
  });
  const modal = adding ? <BdContactForm preset={{ account: acc }} onClose={() => setAdding(false)} onCreate={(m, c) => { setAdding(false); f.set(key)(contactsOf({ name: acc }).includes(c) ? c.id : ''); }} /> : null;
  return [field, modal];
}
