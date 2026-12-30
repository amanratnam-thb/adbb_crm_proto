// Business Development Tasks list: /business-development/tasks
import React from 'react';
import ListPage from '../../../components/ListPage.jsx';
import { tasksList } from './list.jsx';
import { listPath } from '../../../routing/paths.js';

export default function TasksPage() {
  return <ListPage cfg={tasksList} path={listPath('bd', 'tasks')} />;
}
