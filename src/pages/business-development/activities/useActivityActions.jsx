// Row actions that open a form over the current page: Create Activity on an account, and Check out on an activity.
// Returns [actions for ListPage, the open form].
import React, { useState } from 'react';
import BdVisitForm from './ActivityForm.jsx';
import BdCheckoutForm from './CheckoutForm.jsx';
import { useCrm } from '../../../store/context.js';

export default function useActivityActions() {
  const { notify } = useCrm(), [form, setForm] = useState(null), done = (m) => { setForm(null); notify(m); };
  const actions = { createVisit: (account) => setForm({ account }), checkOut: (visit) => setForm({ visit }) };
  const modals = !form ? null : form.visit
    ? <BdCheckoutForm visit={form.visit} onClose={() => setForm(null)} onCreate={done} />
    : <BdVisitForm preset={{ account: form.account.name }} onClose={() => setForm(null)} onCreate={done} />;
  return [actions, modals];
}
