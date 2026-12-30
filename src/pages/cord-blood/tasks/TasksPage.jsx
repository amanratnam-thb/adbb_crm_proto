// Cord Blood Tasks list: /cord-blood/tasks
import React from 'react';
import ListPage from '../../../components/ListPage.jsx';
import { cbTasksList } from './list.jsx';
import { listPath } from '../../../routing/paths.js';

export default function TasksPage() {
  return <ListPage cfg={cbTasksList} path={listPath('cbo', 'tasks')} />;
}
