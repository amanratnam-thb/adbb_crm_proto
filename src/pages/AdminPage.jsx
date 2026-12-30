// Placeholder of the Admin workspace.
import React from 'react';
import { Link } from 'react-router-dom';
import { useCrm } from '../store/context.js';
import { homePath } from '../routing/paths.js';

export default function AdminPage() {
  const { wsName } = useCrm();
  return (
    <div className="empty" style={{ margin: '24px' }}>
      <span style={{ fontSize: '15px', fontWeight: 600, color: '#111827' }}>{wsName}</span>
      <span style={{ fontSize: '13px', color: '#4B5563' }}>{"This workspace hasn't been designed yet. Switch back to Cord Blood Operations to see Leads and Enrollments."}</span>
      <Link className="btn2" style={{ marginTop: '8px' }} to={homePath('cbo')}>{'Go to Cord Blood Operations'}</Link>
    </div>
  );
}
