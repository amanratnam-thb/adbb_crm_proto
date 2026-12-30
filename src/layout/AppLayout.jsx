// Frame around every page: sidebar, header, bottom menu, messages, and the Create Lead form, which can stay open
// while other pages are visited. The page itself is drawn by <Outlet />.
import React, { Suspense, useEffect } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { Icon } from '../components/ui.jsx';
import Header from './Header.jsx';
import { MyDetails, BottomNav } from './Mobile.jsx';
import Sidebar from './Sidebar.jsx';
import { watchTables } from './watchTables.js';
import CreateLead from '../pages/cord-blood/leads/CreateLead.jsx';
import { WORKSPACES, listPath, homePath, PROFILE } from '../routing/paths.js';
import { useCrm } from '../store/context.js';

export default function AppLayout() {
  const v = useCrm(), { route } = v, { pathname } = useLocation(), type = useNavigationType();
  const ws = WORKSPACES.find((w) => w.id === v.ws), module = ws.modules.find((m) => m.id === route.module);
  const menu = ws.modules.length ? ws.modules.map((m) => ({ ...m, to: listPath(ws.id, m.id), on: m.id === route.module })) : [{ id: 'home', label: 'Home', icon: 'grid', bar: true, to: homePath(ws.id), on: route.ws === ws.id }];
  useEffect(() => watchTables(document.getElementById('root')), []);
  // A new page starts at the top. Tabs and forms of the same record don't scroll, and Back keeps the browser's position.
  useEffect(() => { if (type !== 'POP') window.scrollTo(0, 0); }, [route.ws, route.module, route.id, pathname === PROFILE]);
  useEffect(() => { document.title = [route.id && module.record + ' ' + route.id, pathname === PROFILE ? 'Profile' : module && module.label, ws.name].filter(Boolean).join(' · ') + ' | ADBB CRM'; }, [pathname]);
  return (
    <div className="app">
      <Sidebar menu={menu} />
      <main style={{ flex: '1 1 auto', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Header />
        <Suspense fallback={null}><Outlet /></Suspense>
        {v.cl ? <CreateLead key={v.clKey} {...v.clOpts} hidden={v.clHide} onOpenLead={v.peekLead} onClose={v.closeCreate} onCreate={v.createLead} /> : null}
        {v.cl && v.clHide ? (
          <div className="resume" role="status">
            <span>{"You have an unfinished new lead"}</span>
            <button className="btn2" onClick={v.closeCreate}>{"Discard"}</button>
            <button className="btn" onClick={v.resumeCreate}>{"Back to Create Lead"}</button>
          </div>
        ) : null}
        {v.toast ? (
          <div className="toast" role="status" style={{"display": "flex", "alignItems": "center", "gap": "14px"}}>
            {v.toast.lead ? <Icon name="check" size={16} color="#4ADE80" /> : null}
            <span>{v.toast.msg}</span>
            {v.toast.lead ? <button className="toast-a" onClick={v.openToastLead}>{"View lead"}</button> : null}
          </div>
        ) : null}
      </main>
      {v.myd ? <MyDetails onClose={v.closeMyd} /> : null}
      <BottomNav items={menu.filter((n) => n.bar)} />
    </div>
  );
}
