// Shared UI pieces: in-app dropdowns (no OS-native menus), filter panel, workspace switcher, icons.
import React, { useEffect, useRef, useState } from 'react';

// Close a popover on outside click or Escape.
export function useDismiss(open, setOpen) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open, setOpen]);
  return ref;
}

const P = {
  check: <path d="M20 6 9 17l-5-5" />,
  updown: <><path d="m7 15 5 5 5-5" /><path d="m7 9 5-5 5 5" /></>,
  down: <path d="m6 9 6 6 6-6" />,
  left: <path d="m15 18-6-6 6-6" />,
  right: <path d="m9 18 6-6-6-6" />,
  download: <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  lock: <><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  filter: <path d="M3 5h18l-7 8v6l-4 2v-8z" />,
  edd: <><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5" /><path d="M16 2v4M8 2v4M3 10h5" /><circle cx="16" cy="16" r="6" /><path d="M16 14v2l1 1" /></>,
  pay: <><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" /></>,
  consent: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M8 17c1-1.5 2-2 3-1s2 .5 3-1" /></>,
  missed: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /><path d="m10 14 4 4M14 14l-4 4" /></>,
  refund: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><path d="M12 8v8M14.5 9.5h-3.25a1.75 1.75 0 0 0 0 3.5h1.5a1.75 1.75 0 0 1 0 3.5H9.5" /></>,
  cert: <><circle cx="12" cy="9" r="6" /><path d="M8.5 14 7 22l5-3 5 3-1.5-8" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></>,
  briefcase: <><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2 13h20" /></>,
  shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></>,
  panel: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18" /></>,
  building: <><rect x="4" y="2" width="16" height="20" rx="2" /><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  deal: <><path d="m11 17 2 2a1 1 0 1 0 3-3" /><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" /><path d="m21 3 1 11h-2M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8" /></>,
  contact: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="11" r="2.5" /><path d="M5.5 17a3.5 3.5 0 0 1 7 0M15 9h3M15 13h3" /></>,
  pin: <><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>,
  task: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="m9 12 2 2 4-4" /></>,
  userplus: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M22 11h-6" /></>,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />,
  database: <><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14a9 3 0 0 0 18 0V5" /><path d="M3 12a9 3 0 0 0 18 0" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  edit: <><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.4 2.6a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z" /></>,
  truck: <><path d="M14 18V6a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.6a1 1 0 0 0-.2-.6l-3.5-4.4a1 1 0 0 0-.8-.4H14" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></>,
  upload: <path d="M12 15V3M7 8l5-5 5 5M5 21h14" />,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
  sort: <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />,
  sortUp: <path d="m7 14 5-5 5 5" />,
  sortDown: <path d="m7 10 5 5 5-5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  copy: <><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
  alert: <><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><path d="M12 9v4M12 17h.01" /></>,
  user: <><circle cx="12" cy="7" r="4" /><path d="M5 21v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1" /></>,
  replay: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></>,
  mail: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></>,
  message: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  more: <><circle cx="5" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="19" cy="12" r="1.5" /></>,
  compass: <><circle cx="12" cy="12" r="10" /><path d="m16 8-2.2 5.8L8 16l2.2-5.8z" /></>,
  signout: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></>
};

export function Icon({ name, size = 16, color = 'currentColor', width = 2, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none', ...style }}>
      {P[name]}
    </svg>
  );
}

// Flatten <option> children, including ones wrapped in fragments by .map().
function optionsOf(children) {
  const out = [];
  const walk = (c) => React.Children.forEach(c, (ch) => {
    if (!ch) return;
    if (ch.type === 'option') {
      const label = [].concat(ch.props.children).join('');
      out.push({ value: ch.props.value !== undefined ? ch.props.value : label, label });
    } else if (ch.props && ch.props.children) walk(ch.props.children);
  });
  walk(children);
  return out;
}

// Scrolls a modal, or the page on phones and tablets, just enough to show a menu that opened out of view.
function useMenuInView(open, ref) {
  useEffect(() => {
    const box = open && ref.current && (ref.current.closest('.cl-bd') || window.matchMedia('(max-width: 1199px)').matches), menu = box && ref.current.querySelector('.menu');
    if (menu) menu.scrollIntoView({ block: 'nearest' });
  }, [open]);
}

// Drop-in replacement for <select>: same value/onChange/<option> API, in-app menu.
// text: shown on the button instead of the chosen option's label.
export function Select({ id, className = '', style, value, onChange, children, disabled, text }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(-1);
  const ref = useDismiss(open, setOpen);
  useMenuInView(open, ref);
  const opts = optionsOf(children);
  const choices = opts.filter((o) => o.value !== '');
  const placeholder = (opts.find((o) => o.value === '') || {}).label || 'Select';
  const cur = choices.find((o) => o.value === value);
  const pick = (o) => { onChange && onChange({ target: { value: o.value } }); setOpen(false); };
  const onKey = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) { setOpen(true); setHi(Math.max(0, choices.indexOf(cur))); return; }
      setHi((h) => (h + (e.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length);
    } else if ((e.key === 'Enter' || e.key === ' ') && open && hi >= 0) { e.preventDefault(); pick(choices[hi]); }
  };
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" id={id} className={`${className} sel`} style={style} disabled={disabled} aria-haspopup="listbox" aria-expanded={open}
        onClick={() => { setOpen(!open); setHi(choices.indexOf(cur)); }} onKeyDown={onKey}>
        <span className={cur ? '' : 'ph'}>{text || (cur ? cur.label : placeholder)}</span>
      </button>
      {open ? (
        <ul role="listbox" className="menu">
          {choices.map((o, i) => (
            <li key={o.value} role="option" aria-selected={o.value === value} className={`mi ${o.value === value ? 'on' : ''} ${i === hi ? 'hi' : ''}`}
              onMouseEnter={() => setHi(i)} onMouseDown={(e) => { e.preventDefault(); pick(o); }}>
              <span style={{ flex: 1 }}>{o.label}</span>
              {o.value === value ? <Icon name="check" size={14} /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

// Multi-select with checkboxes. `locked` shows a fixed value that can't be changed.
export function MultiSelect({ label, options, value = [], onChange, locked, ph = 'Select multiple...' }) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, setOpen);
  useMenuInView(open, ref);
  const text = locked ? locked : (value.length === 0 ? ph : (value.length <= 2 ? value.join(', ') : value.length + ' selected'));
  const toggle = (o) => onChange(value.indexOf(o) >= 0 ? value.filter((x) => x !== o) : value.concat([o]));
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" className={`ms ${locked ? 'lk' : ''} ${value.length ? 'has' : ''}`} disabled={!!locked} aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className={value.length || locked ? '' : 'ph'}>{text}</span>
        <Icon name={locked ? 'lock' : 'updown'} size={14} color="#6B7280" />
      </button>
      {open ? (
        <ul role="listbox" aria-multiselectable="true" className="menu">
          {options.map((o) => {
            const on = value.indexOf(o) >= 0;
            return (
              <li key={o} role="option" aria-selected={on} className={`mi ${on ? 'on' : ''}`} onMouseDown={(e) => { e.preventDefault(); toggle(o); }}>
                <span className={`cb ${on ? 'on' : ''}`}>{on ? <Icon name="check" size={11} color="#fff" width={3} /> : null}</span>
                <span style={{ flex: 1 }}>{o}</span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

// "More Filters" button with its panel. fields: [{key, label, options, locked}]. applied: {key: [values]}.
// icon: only an icon on the button. head: controls above the fields that apply at once, extra: how many of them are set.
export function FilterButton({ fields, applied, onApply, icon, head, extra = 0 }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(applied);
  const ref = useDismiss(open, setOpen);
  const own = Object.keys(applied).filter((k) => (applied[k] || []).length).length, count = own + extra;
  const dirty = JSON.stringify(draft) !== JSON.stringify(applied);
  const anyDraft = Object.keys(draft).some((k) => (draft[k] || []).length);
  const show = () => { setDraft(applied); setOpen(!open); };
  return (
    <div ref={ref}>
      <button type="button" className={`tb ${icon ? 'fi' : ''} ${open || count ? 'on' : ''}`} aria-label={icon ? 'Filters' : undefined} aria-expanded={open} onClick={show}>
        <Icon name="filter" size={icon ? 18 : 14} />
        {icon ? null : 'More Filters'}
        {count ? <span className="bn">{count}</span> : null}
        {icon ? null : <Icon name="down" size={14} />}
      </button>
      {open ? (
        <div className="fp" role="dialog" aria-label="Filters">
          <div className="fp-h">
            <span>{'Filters'}</span>
            <button type="button" aria-label="Close filters" className="ib" onClick={() => setOpen(false)}><Icon name="x" size={16} /></button>
          </div>
          <div className="fp-b">
            {head}
            {fields.map((f) => (
              <div key={f.key} className="fp-f">
                <span className="fp-l">{f.label}</span>
                <MultiSelect label={f.label} options={f.options} locked={f.locked} value={draft[f.key] || []}
                  onChange={(vals) => setDraft(Object.assign({}, draft, { [f.key]: vals }))} />
              </div>
            ))}
          </div>
          <div className="fp-f2">
            <button type="button" className="lk2" disabled={!anyDraft && !own} onClick={() => { setDraft({}); onApply({}); setOpen(false); }}>{'Clear Filters'}</button>
            <button type="button" className="btn" disabled={!dirty} onClick={() => { onApply(draft); setOpen(false); }}>{'Apply'}</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

// Workspace picker in the sidebar.
export function WorkspaceSwitcher({ workspaces, value, onChange, collapsed }) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, setOpen);
  const cur = workspaces.find((w) => w.id === value) || workspaces[0];
  const tile = (w, s) => (
    <span className="wt" style={{ width: s, height: s, background: w.bg, color: w.fg }}><Icon name={w.icon} size={s / 2} /></span>
  );
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" className={`ws ${collapsed ? 'c' : ''}`} aria-haspopup="listbox" aria-expanded={open} title={collapsed ? cur.name : undefined} onClick={() => setOpen(!open)}>
        {tile(cur, 28)}
        {collapsed ? null : <><span className="wn">{cur.name}</span><Icon name="updown" size={14} color="#6B7280" /></>}
      </button>
      {open ? (
        <ul role="listbox" aria-label="Workspace" className={`menu wm ${collapsed ? 'rt' : ''}`}>
          <li className="mh">{'Workspaces'}</li>
          {workspaces.map((w) => (
            <li key={w.id} role="option" aria-selected={w.id === value} className={`mi ${w.id === value ? 'on' : ''}`}
              onMouseDown={(e) => { e.preventDefault(); onChange(w.id); setOpen(false); }}>
              {tile(w, 24)}
              <span style={{ flex: 1 }}>{w.name}</span>
              {w.id === value ? <Icon name="check" size={14} /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

// Pagination: "1–10 of 17", page numbers and a page-size picker. toTop: scroll up after changing page.
export function Pager({ pager, toTop }) {
  const p = toTop ? Object.assign({}, pager, { go: (n) => { pager.go(n); window.scrollTo(0, 0); } }) : pager;
  return (
    <div className="pgr">
      <span className="pgr-c">{p.from + '–' + p.to + ' of ' + p.total}</span>
      <div className="pgr-n">
        <button type="button" className="pb" aria-label="Previous page" disabled={p.page <= 1} onClick={() => p.go(p.page - 1)}><Icon name="left" size={14} /></button>
        {p.nums.map((n, i) => n === '…'
          ? <span key={'e' + i} className="pe">{'…'}</span>
          : <button key={n} type="button" className={`pb ${n === p.page ? 'on' : ''}`} aria-current={n === p.page ? 'page' : undefined} onClick={() => p.go(n)}>{n}</button>)}
        <button type="button" className="pb" aria-label="Next page" disabled={p.page >= p.pages} onClick={() => p.go(p.page + 1)}><Icon name="right" size={14} /></button>
      </div>
      <div className="pgr-s">
        <Select className="tb" value={String(p.size)} onChange={(e) => p.setSize(+e.target.value)}>
          {[10, 25, 50].map((n) => <option key={n} value={String(n)}>{n + ' / page'}</option>)}
        </Select>
      </div>
    </div>
  );
}

// Avatar button in the header with the signed-in user's menu. On phones and tablets it opens the profile page instead.
export function ProfileMenu({ user, onPick, onPage, onSignOut }) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, setOpen);
  const item = (icon, label) => (
    <button type="button" className="pm-i" onClick={() => { setOpen(false); onPick(label); }}><Icon name={icon} size={16} />{label}</button>
  );
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" className="pm-b" aria-label="Your profile" aria-expanded={open} onClick={() => (window.matchMedia('(max-width: 1199px)').matches ? onPage() : setOpen(!open))}>{user.name[0]}</button>
      {open ? (
        <div className="pm">
          <div className="pm-h"><b>{user.name}</b><span>{user.email}</span></div>
          <div className="pm-s">
            {item('user', 'Profile')}
            {item('replay', 'Replay workspace welcome')}
            {item('compass', 'Start guided tour')}
          </div>
          <div className="pm-s"><button type="button" className="pm-i out" onClick={onSignOut}><Icon name="signout" size={16} />{'Sign out'}</button></div>
        </div>
      ) : null}
    </div>
  );
}
