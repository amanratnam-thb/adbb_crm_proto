// Profile page: /profile. Opened from the profile button on phones and tablets.
import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/ui.jsx';
import { WorkspaceButton } from '../layout/Mobile.jsx';
import { WORKSPACES, listPath } from '../routing/paths.js';
import { useCrm } from '../store/context.js';

export default function ProfilePage() {
  const { user, ws, openMyd: onDetails, notify, signOut: onSignOut, closeProf: onClose } = useCrm(), onPick = (l) => notify(l + " isn't designed yet");
  const modules = WORKSPACES.find((w) => w.id === ws).modules.filter((m) => !m.bar); // the others are on the bottom menu
  const row = (icon, label, go) => <button type="button" className="pf-r" onClick={go || (() => onPick(label))}><Icon name={icon} size={20} color="#4B5563" /><span>{label}</span><Icon name="right" size={16} color="#9CA3AF" /></button>;
  return (
    <section className="pf" aria-label="Profile">
      <div className="pf-h"><button type="button" className="dl-b" aria-label="Close profile" onClick={onClose}><Icon name="left" size={22} /></button><h1 className="h1">{'Profile'}</h1></div>
      <div className="pf-b">
        <div className="pf-u"><span className="pf-a">{user.name[0]}</span><div><b>{user.name}</b><span>{user.email}</span><span>{user.role}</span><span>{user.team}</span></div></div>
        <h2 className="pf-l pf-w">{'Workspace'}</h2>
        <div className="pf-c pf-w"><WorkspaceButton row /></div>
        {modules.length ? <><h2 className="pf-l">{'More in this workspace'}</h2><div className="pf-c">{modules.map((n) => <Link key={n.id} to={listPath(ws, n.id)} className="pf-r"><Icon name={n.icon} size={20} color="#4B5563" /><span>{n.label}</span><Icon name="right" size={16} color="#9CA3AF" /></Link>)}</div></> : null}
        <h2 className="pf-l">{'Account'}</h2>
        <div className="pf-c">{row('user', 'My details', onDetails)}{row('replay', 'Replay workspace welcome')}{row('compass', 'Start guided tour')}</div>
        <button type="button" className="pf-o" onClick={onSignOut}><Icon name="signout" size={18} />{'Sign out'}</button>
        <div className="pf-p">{'Powered by'}<img src="/thb-logo-trim.png" alt="THB" style={{ height: '20px' }} /></div>
      </div>
    </section>
  );
}
