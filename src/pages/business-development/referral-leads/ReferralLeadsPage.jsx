// Referral Leads list: /business-development/referral-leads
import React from 'react';
import ListPage from '../../../components/ListPage.jsx';
import { referralList } from './list.jsx';
import { listPath } from '../../../routing/paths.js';

export default function ReferralLeadsPage() {
  return <ListPage cfg={referralList} path={listPath('bd', 'referral')} />;
}
