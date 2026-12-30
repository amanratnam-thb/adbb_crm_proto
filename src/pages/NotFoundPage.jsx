// Shown for an unknown address, and for a record ID that does not exist. what: for example "Lead", list: path of its list.
import React from 'react';
import { Link } from 'react-router-dom';
import { useCrm } from '../store/context.js';
import { homePath } from '../routing/paths.js';

export default function NotFoundPage({ what, id, list }) {
  const { ws } = useCrm();
  return (
    <div className="empty" style={{ margin: '24px' }}>
      <h1 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#111827' }}>{what ? what + ' ' + id + ' was not found' : 'Page not found'}</h1>
      <span style={{ fontSize: '13px', color: '#4B5563' }}>{what ? 'Check the ID. Records created in this prototype are lost when the page is refreshed.' : 'Check the address, or go back to the start.'}</span>
      <Link className="btn2" style={{ marginTop: '8px' }} to={list || homePath(ws)}>{list ? 'Back to the list' : 'Go to the start page'}</Link>
    </div>
  );
}
