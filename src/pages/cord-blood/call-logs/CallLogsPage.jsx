// Call Logs list: /cord-blood/call-logs
import React, { useState } from 'react';
import ListPage from '../../../components/ListPage.jsx';
import { ME } from '../../../data/bdData.js';
import { saveTask } from '../../../data/cbTasksData.js';
import CreateMenu from './CreateMenu.jsx';
import { callsList } from './list.jsx';
import CreateTask from '../tasks/CreateTask.jsx';
import { listPath } from '../../../routing/paths.js';
import { useCrm } from '../../../store/context.js';

export default function CallLogsPage() {
  const { notify, openCreateFor } = useCrm(), [task, setTask] = useState(false);
  const newLead = () => openCreateFor(null), newTask = () => setTask(true);
  return (
    <>
      <ListPage cfg={callsList} path={listPath('cbo', 'calls')} action={<CreateMenu onLead={newLead} onTask={newTask} />}
        createItems={[{ id: 'lead', label: 'Create Lead', icon: 'userplus', go: newLead }, { id: 'task', label: 'Create Task', icon: 'task', go: newTask }]} />
      {task ? <CreateTask me={ME} onClose={() => setTask(false)} onCreate={(t) => { notify(saveTask(t)); setTask(false); }} /> : null}
    </>
  );
}
