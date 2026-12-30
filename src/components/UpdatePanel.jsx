// The update form of a details page. On desktop it is a panel next to the details. On phones and tablets (small)
// it is a button fixed above the bottom menu, on every tab, that opens the form full screen.
// base: the record's URL; the full-screen form is at base + '/edit', so the phone's Back button closes it.
// save() returns false when the form has errors, which keeps the form open. note: shown after saving.
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Dialog from './Dialog.jsx';
import { useCloseTo } from '../routing/hooks.jsx';
import { tabSlug } from '../routing/paths.js';

export default function UpdatePanel({ base, title, small, basis = 270, boxRef, save, saved, note, children }) {
  const navigate = useNavigate(), { pathname, state } = useLocation(), close = useCloseTo(base), [msg, setMsg] = useState(false);
  const open = pathname === base + '/edit', tab = tabSlug(pathname.slice(base.length).split('/').filter(Boolean), state);
  useEffect(() => { if (!msg) return undefined; const t = setTimeout(() => setMsg(false), 3000); return () => clearTimeout(t); }, [msg]);
  if (small) {
    return (
      <>
        <div className="ub"><button type="button" className="btn" onClick={() => { setMsg(false); navigate(base + '/edit', { state: { ...state, modal: true, tab } }); }}>{title}</button></div>
        {open ? (
          <Dialog title={title} size="full" boxRef={boxRef} onClose={close} footer={<button type="button" className="btn" onClick={() => { if (save() !== false) { close(); setMsg(true); } }}>{title}</button>}>
            <div className="up-f">{children}</div>
          </Dialog>
        ) : null}
        {msg ? <div className="toast" role="status">{note}</div> : null}
      </>
    );
  }
  return (
    <div className="dt-p" ref={boxRef} style={{ flex: '1 1 ' + basis + 'px', minWidth: 0, border: '1px solid #E5E7EB', borderRadius: '8px' }}>
      <div style={{ padding: '18px 22px', background: '#EAF8FC', fontSize: '15px', fontWeight: 600, borderRadius: '8px 8px 0 0' }}>{title}</div>
      <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '18px' }}>{children}</div>
      <div style={{ padding: '20px 22px 24px', borderTop: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <button type="button" className="btn" onClick={save} style={{ height: '48px', fontSize: '15px' }}>{title}</button>
        {saved ? <span style={{ fontSize: '12px', color: '#047857', textAlign: 'center' }} role="status">{note}</span> : null}
      </div>
    </div>
  );
}
