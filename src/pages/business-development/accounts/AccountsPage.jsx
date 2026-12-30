// Accounts list: /business-development/accounts
import React from 'react';
import ListPage from '../../../components/ListPage.jsx';
import { accountsList } from './list.jsx';
import useActivityActions from '../activities/useActivityActions.jsx';
import { listPath } from '../../../routing/paths.js';

export default function AccountsPage() {
  const [actions, modals] = useActivityActions();
  return <><ListPage cfg={accountsList} path={listPath('bd', 'accounts')} actions={actions} />{modals}</>;
}
