// Deals list: /business-development/deals
import React from 'react';
import ListPage from '../../../components/ListPage.jsx';
import { dealsList } from './list.jsx';
import { listPath } from '../../../routing/paths.js';

export default function DealsPage() {
  return <ListPage cfg={dealsList} path={listPath('bd', 'deals')} />;
}
