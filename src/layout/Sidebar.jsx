// Left menu on desktop. menu: the modules of the workspace, from AppLayout.
import React from 'react';
import { Link } from 'react-router-dom';
import { WorkspaceSwitcher, Icon } from '../components/ui.jsx';
import { useCrm } from '../store/context.js';

export default function Sidebar({ menu }) {
  const v = useCrm();
  return (
    <aside className={`side ${v.navC ? 'c' : ''}`}>
      <div className="logo">
        {v.navC
          ? <img src="/adbb-mark.png" alt="Abu Dhabi Biobank" style={{ height: '34px' }} />
          : <img src="/adbb-logo.png" alt="Abu Dhabi Biobank" style={{ height: '40px' }} />}
      </div>
      <WorkspaceSwitcher workspaces={v.workspaces} value={v.ws} onChange={v.setWs} collapsed={v.navC} />
      <nav style={{"display": "flex", "flexDirection": "column", "gap": "2px"}} aria-label="Main">
        {menu.map((n) => (
          <Link key={n.id} to={n.to} className={`nav ${n.on ? 'act' : ''}`} aria-current={n.on ? 'page' : undefined} title={v.navC ? n.label : undefined}>
            <Icon name={n.icon} size={18} />
            <span className="nl">{n.label}</span>
          </Link>
        ))}
      </nav>
      <div className="pw">
        {v.navC
          ? <img src="/thb-mark.png" alt="Powered by THB" title="Powered by THB" style={{ height: '24px' }} />
          : <><span>{"Powered by"}</span><img src="/thb-logo-trim.png" alt="THB" style={{ height: '20px' }} /></>}
      </div>
    </aside>
  );
}
