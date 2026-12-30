// Phone and tablet shell: bottom menu, slide-up sheets, workspace button and My details.
// The matching styles are in responsive.css.
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import Dialog from '../components/Dialog.jsx';
import { Icon } from '../components/ui.jsx';
import { useCrm } from '../store/context.js';

// Slide-up menu. items: [{ id, label, icon, on, go }].
export function Sheet({ title, items, onClose }) {
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [onClose]);
  return createPortal(
    <div className="sh-ov" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sh-md" role="dialog" aria-modal="true" aria-label={title}>
        <div className="sh-t"><b>{title}</b><button type="button" className="ib" aria-label="Close" onClick={onClose}><Icon name="x" size={18} /></button></div>
        {items.map((n) => <button key={n.id} type="button" className={`sh-i ${n.on ? 'on' : ''}`} onClick={() => { onClose(); n.go(); }}>{n.tile || <Icon name={n.icon} size={20} />}<span>{n.label}</span>{n.on ? <Icon name="check" size={18} /> : null}</button>)}
      </div>
    </div>, document.body);
}

const Tile = ({ w, size = 32 }) => <span className="wt" style={{ width: size, height: size, background: w.bg, color: w.fg }}><Icon name={w.icon} size={size / 2} /></span>;
// Shows the current workspace and opens the list of workspaces from the bottom. row: as a row of the profile page.
export function WorkspaceButton({ row }) {
  const { workspaces, ws, setWs } = useCrm(), [open, setOpen] = useState(false), cur = workspaces.find((w) => w.id === ws);
  return (
    <>
      <button type="button" className={row ? 'pf-r' : 'wsb'} aria-label={'Switch workspace, now ' + cur.name} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        <Tile w={cur} size={row ? 32 : 26} /><span>{cur.name}</span>{row ? <em>{'Switch'}</em> : <Icon name="updown" size={16} color="#6B7280" />}
      </button>
      {open ? <Sheet title="Switch workspace" items={workspaces.map((w) => ({ id: w.id, label: w.name, tile: <Tile w={w} />, on: w.id === ws, go: () => setWs(w.id) }))} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

const Status = ({ user }) => <span className={`us ${user.online ? 'on' : ''}`}><i />{user.online ? 'Online' : 'Offline'}</span>;
// Read-only details of the signed-in user, also opened from the profile menu on desktop.
export function MyDetails({ onClose }) {
  const { user } = useCrm();
  return (
    <Dialog title="My details" size="sm" onClose={onClose}>
      <dl className="myd">{[['Full name', user.name], ['Email', user.email], ['Phone number', user.phone], ['Role', user.role], ['Team', user.team], ['Status', <Status user={user} />]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </Dialog>
  );
}

// items: the modules on the menu. The others are on the profile page.
export function BottomNav({ items }) {
  return (
    <nav className="bnav" aria-label="Main menu">
      {items.map((n) => <Link key={n.id} to={n.to} className={`bn-i ${n.on ? 'on' : ''}`} aria-current={n.on ? 'page' : undefined}><i><Icon name={n.icon} size={22} width={1.8} /></i><span>{n.label}</span></Link>)}
    </nav>
  );
}

// One "+" in the header for the create actions that have their own buttons on wide screens.
export function QuickCreate({ items }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="qc" aria-label="Create new" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}><Icon name="plus" size={18} width={2.4} /></button>
      {open ? <Sheet title="Create new" items={items} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

