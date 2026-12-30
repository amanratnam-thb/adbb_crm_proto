// Business Development workspace: the open module's list, or the details page of an account, deal or contact on top of it.
// Also draws the Cord Blood Tasks and Contacts lists. Kept apart from bd.jsx so that no files import each other in a circle.
import React, { useEffect, useState } from 'react';
import { MODULES, ListPage, saveTask } from './bd.jsx';
import { ME, accounts, contacts, deals } from './bdData.js';
import { BdVisitForm, BdCheckoutForm } from './bdForms.jsx';
import CreateTask from './CreateTask.jsx';
import DealDetail from './DealDetail.jsx';
import ContactDetail from './ContactDetail.jsx';
import AccountDetail from './AccountDetail.jsx';
import { leadsOf } from './contacts.js';

export const CB_TASKS = 'cbTasks';
export const CB_CONTACTS = 'cbContacts';
// create: { m, n }, set by the New Lead / Deal / Activity buttons in the header to open that module's form.
// recId: the account, deal or contact whose page is open. openRec(id, module, fromTab) opens another; backRec returns.
// recTab: tab to show after returning. The list stays mounted behind it, so its filters and page are kept.
export default function BDWorkspace({ module, onCreateLead, create, recId, recTab, openRec, backRec, profile }) {
  const [msg, setMsg] = useState('');
  const [taskFor, setTaskFor] = useState(null); // contact a task is being created for
  const [outFor, setOutFor] = useState(null); // activity being checked out
  const [visitFor, setVisitFor] = useState(null); // account an activity is being created for
  useEffect(() => { if (!msg) return undefined; const t = setTimeout(() => setMsg(''), 2600); return () => clearTimeout(t); }, [msg]);
  const actions = { createLead: onCreateLead, createTask: setTaskFor, createVisit: setVisitFor, checkOut: setOutFor, openRec: (r) => openRec(r.id) };
  const deal = module === 'deals' && recId ? deals.find((x) => x.id === recId) : null;
  const contact = module === 'contacts' && recId ? contacts.find((x) => x.id === recId) : null;
  const account = module === 'accounts' && recId ? accounts.find((x) => x.id === recId) : null;
  const now = create && create.m === module ? create.n : 0;
  return (
    <>
      <div style={{ display: deal || contact || account ? 'none' : 'contents' }}><ListPage key={module + now} cfg={MODULES[module]} toast={setMsg} actions={actions} startForm={now > 0} mobile={module} profile={profile} /></div>
      {deal ? <DealDetail key={deal.id} deal={deal} back={backRec} openRec={openRec} /> : null}
      {contact ? <ContactDetail key={contact.id} contact={contact} back={backRec} toast={setMsg} openRec={openRec} startTab={recTab} /> : null}
      {account ? <AccountDetail key={account.id} account={account} back={backRec} toast={setMsg} actions={actions} openRec={openRec} startTab={recTab} /> : null}
      {outFor ? <BdCheckoutForm visit={outFor} onClose={() => setOutFor(null)} onCreate={(m) => { setMsg(m); setOutFor(null); }} /> : null}
      {visitFor ? <BdVisitForm preset={{ account: visitFor.name }} onClose={() => setVisitFor(null)} onCreate={(m) => { setMsg(m); setVisitFor(null); }} /> : null}
      {taskFor ? <CreateTask me={ME} leadId={leadsOf(taskFor)[0].lid} onClose={() => setTaskFor(null)} onCreate={(t) => { setMsg(saveTask(t)); setTaskFor(null); }} /> : null}
      {msg ? <div className="toast" role="status">{msg}</div> : null}
    </>
  );
}
