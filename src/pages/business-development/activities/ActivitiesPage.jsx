// Activity list: /business-development/activities
import React from 'react';
import ListPage from '../../../components/ListPage.jsx';
import { activitiesList } from './list.jsx';
import useActivityActions from './useActivityActions.jsx';
import { listPath } from '../../../routing/paths.js';

export default function ActivitiesPage() {
  const [actions, modals] = useActivityActions();
  return <><ListPage cfg={activitiesList} path={listPath('bd', 'visits')} actions={actions} />{modals}</>;
}
