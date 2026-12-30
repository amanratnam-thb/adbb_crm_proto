// Top bar: breadcrumbs from the URL, the quick create buttons of Business Development, and the profile menu.
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon, ProfileMenu } from '../components/ui.jsx';
import { WorkspaceButton, QuickCreate } from './Mobile.jsx';
import { WORKSPACES, listPath, newPath } from '../routing/paths.js';
import { useCrm } from '../store/context.js';

const QUICK = [['leads', 'New Lead', 'users'], ['deals', 'New Deal', 'deal'], ['visits', 'New Activity', 'pin']];

export default function Header() {
  const v = useCrm(), navigate = useNavigate(), { route } = v;
  const module = route.module ? WORKSPACES.find((w) => w.id === route.ws).modules.find((m) => m.id === route.module) : null, list = module ? listPath(route.ws, route.module) : '';
  const quick = QUICK.map(([id, label, icon]) => ({ id, label, icon, to: newPath('bd', id) }));
  return (
    <header className={`hdr ${module && !route.id ? 'ml-x-hdr' : ''}`} style={{"background": "#FFFFFF", "borderBottom": "1px solid #E5E7EB", "minHeight": "52px", "padding": "0 20px", "display": "flex", "alignItems": "center", "justifyContent": "space-between", "gap": "16px", "flexWrap": "wrap"}}>
      <div className="crumbs" style={{"display": "flex", "alignItems": "center", "gap": "10px", "fontSize": "13px", "flexWrap": "wrap"}}>
        <img className="hd-l" src="/adbb-mark.png" alt="" style={{"display": "none", "height": "30px"}} />
        <button className="ib tgl" aria-label={v.navC ? 'Expand sidebar' : 'Collapse sidebar'} title={v.navC ? 'Expand sidebar' : 'Collapse sidebar'} onClick={v.toggleNav}>
          <Icon name="panel" size={16} />
        </button>
        {route.ws === 'cbo' && route.module === 'leads' && route.id ? <Link aria-label="Back to leads" to={list} style={{ color: '#111827', display: 'flex', padding: '4px' }}><Icon name="back" size={16} /></Link> : null}
        <WorkspaceButton />
        <span className="ws-n" style={{"color": "#4B5563"}}>
          {v.wsName}
        </span>
        {module ? (
          <>
            <Icon name="right" size={14} color="#9CA3AF" />
            <Link to={list} style={{ fontWeight: 500, color: '#111827', textDecoration: 'none' }}>{module.label}</Link>
          </>
        ) : null}
        {route.id ? (
          <>
            <Icon name="right" size={14} color="#9CA3AF" />
            <span style={{ fontWeight: 500, color: '#111827', fontVariantNumeric: 'tabular-nums' }}>{module.record + ' #' + route.id}</span>
          </>
        ) : null}
      </div>
      <div style={{"display": "flex", "alignItems": "center", "gap": "16px", "fontSize": "13px"}}>
        {route.ws === 'bd' ? (
          <div style={{ display: 'flex', gap: '8px' }}>
            {quick.map((q) => <Link key={q.id} className="hb" title={q.label} to={q.to}><Icon name="plus" size={13} /><span>{q.label}</span></Link>)}
            <QuickCreate items={quick.map((q) => ({ ...q, go: () => navigate(q.to) }))} />
          </div>
        ) : null}
        <button aria-label="Help" className="hd-x" style={{"border": "0", "background": "transparent", "color": "#6B7280", "cursor": "pointer", "display": "flex"}}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10"></circle>
            <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"></path>
            <path d="M12 17h.01"></path>
          </svg>
        </button>
        <span className="hd-x" style={{"display": "flex", "alignItems": "center", "gap": "6px", "color": "#111827"}}>
          <span style={{"width": "8px", "height": "8px", "borderRadius": "50%", "background": "#16A34A"}}></span>
          {"Online"}
        </span>
        <ProfileMenu user={v.user} onDetails={v.openMyd} onPick={(l) => v.notify(l + " isn't designed yet")} onPage={v.openProf} onSignOut={v.signOut} />
      </div>
    </header>
  );
}
