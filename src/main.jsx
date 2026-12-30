import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import './responsive.css';

// Deep links match the design artboards:
//   /                               Leads list
//   /?screen=detail&lead=sneha      Lead details
//   /?screen=enrollments            Enrollments
//   /?screen=enrollment&enr=ENR-26-0412   Enrollment details
//   /?screen=detail&lead=fatima&modal=enroll   Create Enrollment form
//   /?screen=calls                  Call Logs (add &call=ID with screen=call for one call)
//   /?screen=bulk                   Bulk Upload
//   /?screen=tasks                  Tasks
//   /?screen=contacts               Contacts (patients)
//   /?modal=create                  Create Lead modal
//   /?screen=enrollment&enr=ENR-26-0420&modal=plan|summary|done   Book Services drawer steps
//   /?ws=bd&mod=accounts|leads|deals|contacts|activity|tasks|referral   Business Development (add &modal=create for the create form, mod=accounts&account=ID, mod=deals&deal=ID or mod=contacts&contact=ID for one record)
const q = new URLSearchParams(window.location.search);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App
      startScreen={q.get('screen') || 'leads'}
      startLead={q.get('lead') || 'ananya'}
      startEnr={q.get('enr') || ''}
      startCall={q.get('call') || ''}
      startModal={q.get('modal') || ''}
      startAccount={q.get('account') || ''}
      startDeal={q.get('deal') || ''}
      startContact={q.get('contact') || ''}
      startWs={q.get('ws') || ''}
      startMod={q.get('mod') || ''}
    />
  </React.StrictMode>
);
