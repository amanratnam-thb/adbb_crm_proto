// Navigation helpers shared by the pages.
import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { recordPath, tabSlug } from './paths.js';

// Closes a form that has its own URL. If it was opened from the app this goes back, so the browser's Back button
// doesn't open it again; if it was opened from a link it goes to `path`.
export function useCloseTo(path) {
  const navigate = useNavigate(), { state } = useLocation();
  return () => (state && state.modal ? navigate(-1) : navigate(path, { replace: true, state }));
}

// The open tab of a record page. tabs: [id, label, slug]; the first tab has no slug and is the record's own URL.
export function useTabs(base, tabs) {
  const navigate = useNavigate(), { state } = useLocation(), sub = (useParams()['*'] || '').split('/').filter(Boolean);
  const slug = tabSlug(sub, state), cur = tabs.find((t) => t[2] && t[2] === slug) || tabs[0];
  return [cur[0], (id) => { const t = tabs.find((x) => x[0] === id); navigate(base + (t[2] ? '/' + t[2] : ''), { state }); }];
}

// Opens a Business Development record from another record's page. Its Back button then returns to this page and tab.
export function useOpenRecord() {
  const navigate = useNavigate(), { pathname, state } = useLocation();
  return (id, module) => navigate(recordPath('bd', module, id), { state: { from: { path: pathname, state } } });
}
export function useBack(list) {
  const navigate = useNavigate(), { state } = useLocation(), from = state && state.from;
  return () => (from ? navigate(from.path, { state: from.state }) : navigate(list));
}

// A record's ID or name in a list: a real link, so it can be opened in a new tab. c: the row's ctx from ListPage.
export const RecordLink = ({ c, children, ...rest }) => (c.to ? <Link to={c.to} state={c.state} {...rest}>{children}</Link> : <button type="button" onClick={c.open} {...rest}>{children}</button>);

// useState that survives leaving the page, so a list keeps its search, filters and page while a record is open.
// Without a key it is a plain useState.
const memory = new Map();
export function useSticky(key, initial) {
  const [v, setV] = useState(() => (key && memory.has(key) ? memory.get(key) : initial));
  const set = (next) => setV((p) => { const n = typeof next === 'function' ? next(p) : next; if (key) memory.set(key, n); return n; });
  return [v, set];
}
