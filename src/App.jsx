// Routes. Each page is its own file and is only downloaded when it is opened. URLs are defined in routing/paths.js.
import React, { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import CrmStore from './store/CrmStore.jsx';
import AppLayout from './layout/AppLayout.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import { BYID } from './data/leads.js';
import { homePath, legacyPath, parsePath, PROFILE, SIGNED_OUT, WORKSPACES } from './routing/paths.js';

const page = (load) => { const P = lazy(load); return <P />; };
// Per workspace and module: the list page, and the record page if the module has one.
const PAGES = {
  cbo: {
    calls: [page(() => import('./pages/cord-blood/call-logs/CallLogsPage.jsx')), page(() => import('./pages/cord-blood/call-logs/CallPage.jsx'))],
    leads: [page(() => import('./pages/cord-blood/leads/LeadsPage.jsx')), page(() => import('./pages/cord-blood/leads/LeadPage.jsx'))],
    enrollments: [page(() => import('./pages/cord-blood/enrollments/EnrollmentsPage.jsx')), page(() => import('./pages/cord-blood/enrollments/EnrollmentPage.jsx'))],
    tasks: [page(() => import('./pages/cord-blood/tasks/TasksPage.jsx'))],
    contacts: [page(() => import('./pages/cord-blood/contacts/ContactsPage.jsx'))],
    bulk: [page(() => import('./pages/cord-blood/bulk-upload/BulkUploadPage.jsx'))]
  },
  bd: {
    accounts: [page(() => import('./pages/business-development/accounts/AccountsPage.jsx')), page(() => import('./pages/business-development/accounts/AccountPage.jsx'))],
    leads: [page(() => import('./pages/business-development/leads/LeadsPage.jsx'))],
    deals: [page(() => import('./pages/business-development/deals/DealsPage.jsx')), page(() => import('./pages/business-development/deals/DealPage.jsx'))],
    contacts: [page(() => import('./pages/business-development/contacts/ContactsPage.jsx')), page(() => import('./pages/business-development/contacts/ContactPage.jsx'))],
    visits: [page(() => import('./pages/business-development/activities/ActivitiesPage.jsx'))],
    tasks: [page(() => import('./pages/business-development/tasks/TasksPage.jsx'))],
    referral: [page(() => import('./pages/business-development/referral-leads/ReferralLeadsPage.jsx'))]
  },
  admin: {}
};
const NO_FORM = ['calls', 'enrollments', 'bulk', 'referral']; // modules whose list has no create form of its own

function Home() {
  const { search } = useLocation();
  return <Navigate replace to={legacyPath(search, (k) => (BYID[k] || {}).lid)} />;
}

function Store({ children }) {
  const location = useLocation(), navigate = useNavigate(), [, bump] = useState(0);
  useEffect(() => { const m = window.matchMedia('(max-width: 1023px)'), f = () => bump((n) => n + 1); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  return <CrmStore location={location} route={parsePath(location.pathname)} navigate={navigate}>{children}</CrmStore>;
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Store>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path={SIGNED_OUT} element={page(() => import('./pages/SignedOutPage.jsx'))} />
            <Route element={<AppLayout />}>
              {WORKSPACES.map((w) => (
                <Route key={w.id} path={w.slug}>
                  <Route index element={w.home ? <Navigate replace to={homePath(w.id)} /> : page(() => import('./pages/AdminPage.jsx'))} />
                  {w.modules.map(({ id, slug }) => {
                    const [list, record] = PAGES[w.id][id];
                    return (
                      <Route key={id} path={slug}>
                        <Route index element={list} />
                        {NO_FORM.includes(id) ? null : <Route path="new" element={list} />}
                        {record ? <Route path=":recordId/*" element={record} /> : null}
                      </Route>
                    );
                  })}
                </Route>
              ))}
              <Route path={PROFILE} element={page(() => import('./pages/ProfilePage.jsx'))} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </Store>
    </BrowserRouter>
  );
}
