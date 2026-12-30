// Cord Blood Contacts (patients) list: /cord-blood/contacts
import React, { useState } from 'react';
import ListPage from '../../../components/ListPage.jsx';
import { ME } from '../../../data/bdData.js';
import { saveTask } from '../../../data/cbTasksData.js';
import { leadsOf } from '../../../data/contacts.js';
import { patientsList } from './list.jsx';
import CreateTask from '../tasks/CreateTask.jsx';
import { listPath } from '../../../routing/paths.js';
import { useCrm } from '../../../store/context.js';

export default function ContactsPage() {
  const { notify, openCreateFor } = useCrm(), [taskFor, setTaskFor] = useState(null); // contact a task is being created for
  return (
    <>
      <ListPage cfg={patientsList} path={listPath('cbo', 'contacts')} actions={{ createLead: openCreateFor, createTask: setTaskFor }} />
      {taskFor ? <CreateTask me={ME} leadId={leadsOf(taskFor)[0].lid} onClose={() => setTaskFor(null)} onCreate={(t) => { notify(saveTask(t)); setTaskFor(null); }} /> : null}
    </>
  );
}
