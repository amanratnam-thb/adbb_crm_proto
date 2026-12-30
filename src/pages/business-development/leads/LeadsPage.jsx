// Business Development Leads list: /business-development/leads
import React from 'react';
import ListPage from '../../../components/ListPage.jsx';
import { leadsList } from './list.jsx';
import { listPath } from '../../../routing/paths.js';

export default function LeadsPage() {
  return <ListPage cfg={leadsList} path={listPath('bd', 'leads')} />;
}
