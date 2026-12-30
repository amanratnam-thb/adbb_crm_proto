// Signed-out page: /signed-out.
import React from 'react';
import { Link } from 'react-router-dom';

// Placeholder: the prototype has no accounts, so signing in only opens the app again.
export default function SignedOutPage() {
  return (
    <main className="so">
      <img src="/adbb-logo.png" alt="Abu Dhabi Biobank" style={{ height: '56px' }} />
      <h1 className="h1">{'You are signed out'}</h1>
      <p>{'Sign in to continue to the CRM.'}</p>
      <Link className="btn" to="/">{'Sign in'}</Link>
      <div className="pf-p">{'Powered by'}<img src="/thb-logo-trim.png" alt="THB" style={{ height: '20px' }} /></div>
    </main>
  );
}
