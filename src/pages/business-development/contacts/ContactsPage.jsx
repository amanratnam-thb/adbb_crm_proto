// Business Development Contacts list: /business-development/contacts
import React from 'react';
import ListPage from '../../../components/ListPage.jsx';
import { contactsList } from './list.jsx';
import { listPath } from '../../../routing/paths.js';

export default function ContactsPage() {
  return <ListPage cfg={contactsList} path={listPath('bd', 'contacts')} />;
}
