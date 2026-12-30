// Phone and tablet shell: bottom menu, slide-up sheets, profile page and signed-out screen.
// The matching styles are in responsive.css. SMALL is where the sidebar is replaced by the bottom menu.
import React, { useEffect, useState } from 'react';
import { Icon } from './ui.jsx';

export const SMALL = '(max-width: 1199px)';
export const isSmall = () => window.matchMedia(SMALL).matches;

// Slide-up menu. items: [{ id, label, icon, on, go }].
function Sheet({ title, items, onClose }) {
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="sh-ov" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sh-md" role="dialog" aria-modal="true" aria-label={title}>
        <div className="sh-t"><b>{title}</b><button type="button" className="ib" aria-label="Close" onClick={onClose}><Icon name="x" size={18} /></button></div>
        {items.map((n) => <button key={n.id} type="button" className={`sh-i ${n.on ? 'on' : ''}`} onClick={() => { onClose(); n.go(); }}><Icon name={n.icon} size={20} />{n.label}</button>)}
      </div>
    </div>
  );
}

// items: the workspace's modules. primary: ids shown on phones, where the rest go under More. Tablets show them all.
export function BottomNav({ items, primary }) {
  const [more, setMore] = useState(false);
  const keep = (n) => !primary || primary.includes(n.id), rest = items.filter((n) => !keep(n));
  const shown = items.slice().sort((a, b) => (primary ? (keep(a) ? primary.indexOf(a.id) : 9) - (keep(b) ? primary.indexOf(b.id) : 9) : 0));
  return (
    <>
      <nav className="bnav" aria-label="Main menu">
        {shown.map((n) => (
          <button key={n.id} type="button" className={`bn-i ${n.on ? 'on' : ''} ${keep(n) ? '' : 'ex'}`} aria-current={n.on ? 'page' : undefined} onClick={n.go}><i><Icon name={n.icon} size={22} width={1.8} /></i><span>{n.label}</span></button>
        ))}
        {rest.length ? <button type="button" className={`bn-i bn-m ${rest.some((n) => n.on) ? 'on' : ''}`} aria-haspopup="dialog" aria-expanded={more} onClick={() => setMore(true)}><i><Icon name="more" size={22} /></i><span>{'More'}</span></button> : null}
      </nav>
      {more ? <Sheet title="More" items={rest} onClose={() => setMore(false)} /> : null}
    </>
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

// modules: modules of the workspace that are not on the bottom menu.
export function ProfilePage({ modules, user, workspaces, ws, setWs, onPick, onSignOut, onClose }) {
  const row = (icon, label) => <button type="button" className="pf-r" onClick={() => onPick(label)}><Icon name={icon} size={20} color="#4B5563" /><span>{label}</span><Icon name="right" size={16} color="#9CA3AF" /></button>;
  return (
    <section className="pf" aria-label="Profile">
      <div className="pf-h"><button type="button" className="dl-b" aria-label="Close profile" onClick={onClose}><Icon name="left" size={22} /></button><h1 className="h1">{'Profile'}</h1></div>
      <div className="pf-b">
        <div className="pf-u"><span className="pf-a">{user.name[0]}</span><div><b>{user.name}</b><span>{user.email}</span></div></div>
        <h2 className="pf-l">{'Workspace'}</h2>
        <div className="pf-c" role="radiogroup" aria-label="Workspace">
          {workspaces.map((w) => (
            <button key={w.id} type="button" role="radio" aria-checked={w.id === ws} className={`pf-r ${w.id === ws ? 'on' : ''}`} onClick={() => setWs(w.id)}>
              <span className="wt" style={{ width: 32, height: 32, background: w.bg, color: w.fg }}><Icon name={w.icon} size={16} /></span><span>{w.name}</span>{w.id === ws ? <Icon name="check" size={18} color="#0E7490" /> : null}
            </button>
          ))}
        </div>
        {modules.length ? <><h2 className="pf-l">{'More in this workspace'}</h2><div className="pf-c">{modules.map((n) => <button key={n.id} type="button" className="pf-r" onClick={n.go}><Icon name={n.icon} size={20} color="#4B5563" /><span>{n.label}</span><Icon name="right" size={16} color="#9CA3AF" /></button>)}</div></> : null}
        <h2 className="pf-l">{'Account'}</h2>
        <div className="pf-c">{row('user', 'My details')}{row('replay', 'Replay workspace welcome')}{row('compass', 'Start guided tour')}</div>
        <button type="button" className="pf-o" onClick={onSignOut}><Icon name="signout" size={18} />{'Sign out'}</button>
        <div className="pf-p">{'Powered by'}<img src="/thb-logo-trim.png" alt="THB" style={{ height: '20px' }} /></div>
      </div>
    </section>
  );
}

// Placeholder: the prototype has no accounts, so signing in only opens the app again.
export function SignedOut({ onSignIn }) {
  return (
    <main className="so">
      <img src="/adbb-logo.png" alt="Abu Dhabi Biobank" style={{ height: '56px' }} />
      <h1 className="h1">{'You are signed out'}</h1>
      <p>{'Sign in to continue to the CRM.'}</p>
      <button type="button" className="btn" onClick={onSignIn}>{'Sign in'}</button>
      <div className="pf-p">{'Powered by'}<img src="/thb-logo-trim.png" alt="THB" style={{ height: '20px' }} /></div>
    </main>
  );
}

// Small screens show each table row as a card, with the column heading before every value. This copies the headings
// onto the cells (data-label) for every table, so tables need no extra markup.
export function watchTables(root) {
  const run = () => root.querySelectorAll('table.t').forEach((t) => {
    const heads = Array.from(t.querySelectorAll('thead th')).map((h) => h.textContent.trim());
    t.querySelectorAll('tbody tr').forEach((r) => Array.from(r.cells).forEach((c, i) => { const l = heads[i] || ''; if (c.dataset.label !== l) c.dataset.label = l; }));
  });
  const o = new MutationObserver(run);
  o.observe(root, { childList: true, subtree: true, characterData: true });
  run();
  return () => o.disconnect();
}
