// Shared by the Business Development forms: useForm (draft, errors, field builders), the modal frame and small helpers.
import React, { useEffect, useRef, useState } from 'react';
import { Field, Pick } from './form.jsx';
import { MultiSelect, Icon } from './ui.jsx';
import { TODAY, accounts, contacts, deals, visits, fmtD } from '../data/bdData.js';

export const nextId = (prefix, list) => prefix + String(list.reduce((m, r) => Math.max(m, +r.id.split('-')[1]), 0) + 1).padStart(5, '0');
export const now = () => new Date(TODAY);
export const day = (s, t) => (s ? new Date(s + 'T' + (t || '18:00')) : null);
export const isoLocal = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
export const digitsOnly = (s) => s.replace(/\D/g, '');
export const commas = (s) => (s ? Number(s).toLocaleString('en-US') : '');
export const pct = (s) => (s === '' || (/^\d{1,3}(\.\d{1,2})?$/.test(s) && +s <= 100) ? '' : 'Enter a number from 0 to 100');
export const accNames = () => accounts.map((a) => a.name).sort((a, b) => a.localeCompare(b));
export const accOf = (name) => accounts.find((a) => a.name === name);
export const conOf = (id) => contacts.find((c) => c.id === id);
export const dealOpts = (acc) => deals.filter((x) => x.account === acc).map((x) => ({ value: x.id, label: x.id + ' · ' + x.name }));
export const visitOpts = (acc) => visits.filter((x) => x.account === acc).map((x) => ({ value: x.id, label: x.id + ' · ' + x.type + ', ' + fmtD(x.checkIn) }));

// Draft state, error display and field builders shared by the forms.
// check(d) returns { field: message }. onSet(next, key, value) can adjust other fields.
export function useForm(prefix, initial, check, onSet) {
  const [d, setD] = useState(initial);
  const [tried, setTried] = useState(false);
  const errs = check(d), bad = Object.keys(errs).filter((k) => errs[k]);
  const set = (k) => (v) => setD((x) => {
    const val = v && v.target ? v.target.value : v, n = Object.assign({}, x, { [k]: val });
    return onSet ? onSet(n, k, val, x) || n : n;
  });
  const isBad = (k) => tried && !!errs[k];
  const id = (k) => prefix + '-' + k;
  const wrap = (k, label, o, el) => (
    <Field key={k} id={id(k)} label={label} req={o.req} action={o.action}>
      {el}
      {isBad(k) ? <span className="ferr" role="alert">{errs[k]}</span> : null}
    </Field>
  );
  return {
    d, setD, set, tried, setTried, bad, isBad, errs, wrap, id,
    text: (k, label, o = {}) => wrap(k, label, o, (
      <input id={id(k)} type={o.type || 'text'} inputMode={o.mode} autoFocus={o.focus} autoComplete="off" aria-invalid={isBad(k)} className={`in ${isBad(k) ? 'bad' : ''}`} style={{ paddingRight: '12px' }} placeholder={o.ph || label}
        value={o.money ? commas(d[k]) : d[k]} onChange={(e) => set(k)(o.money ? digitsOnly(e.target.value).slice(0, 12) : e.target.value)} />
    )),
    pick: (k, label, opts, o = {}) => wrap(k, label, o, (
      <Pick id={id(k)} value={d[k]} onChange={set(k)} ph={o.ph || 'Select ' + label.toLowerCase()} opts={opts} disabled={o.disabled} bad={isBad(k)} clear={!o.req && !o.fixed} />
    )),
    multi: (k, label, options, ph) => wrap(k, label, {}, <MultiSelect label={label} options={options} value={d[k]} onChange={set(k)} ph={ph} />),
    area: (k, label, o = {}) => wrap(k, label, o, (
      <div className="ta-w">
        <textarea id={id(k)} aria-invalid={isBad(k)} className={`in ta ${isBad(k) ? 'bad' : ''}`} maxLength={o.max || 200} placeholder={o.ph || label} value={d[k]} onChange={set(k)} />
        <span aria-hidden="true">{d[k].length + '/' + (o.max || 200)}</span>
      </div>
    )),
    toggle: (k, label, text) => wrap(k, label, {}, (
      <button type="button" id={id(k)} role="switch" aria-checked={d[k]} className="swt" onClick={() => set(k)(!d[k])}><i />{text || (d[k] ? 'Yes' : 'No')}</button>
    ))
  };
}

export const Sec = ({ title, children }) => <section><h3 className="cl-sec">{title}</h3>{children}</section>;
export const Grid = ({ two, children }) => <div className={`cl-g ${two ? 'two' : ''}`}>{children}</div>;

// Modal frame. `child` is a second modal opened from this one; Escape then only closes that one.
export function Shell({ f, title, button, onClose, onSave, child, children }) {
  useEffect(() => {
    if (child) return undefined;
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k);
  }, [onClose, child]);
  const ref = useRef(null);
  const submit = (e) => {
    e.preventDefault(); f.setTried(true);
    if (!f.bad.length) { onSave(); return; }
    setTimeout(() => { const el = ref.current && ref.current.querySelector('.bad'); if (el) el.scrollIntoView({ block: 'center' }); });
  };
  return (
    <>
      <div className="ov" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <form ref={ref} className="md cl-md" role="dialog" aria-modal="true" aria-labelledby={f.id('heading')} onSubmit={submit} noValidate>
          <div className="cl-hd">
            <h2 id={f.id('heading')}>{title}</h2>
            <button type="button" className="ib" aria-label="Close" onClick={onClose}><Icon name="x" size={18} /></button>
          </div>
          <div className="cl-bd">{children}</div>
          <div className="cl-ft">
            {f.tried && f.bad.length ? <span className="ferr" style={{ textAlign: 'center' }}>{'Fix the highlighted fields to continue.'}</span> : null}
            <button type="submit" className="btn" style={{ width: '100%', height: '40px' }}>{button || title}</button>
          </div>
        </form>
      </div>
      {child}
    </>
  );
}

// Changing the account clears everything that was picked from the previous one.
export const resetOn = (...keys) => (n, k, v, old) => { if (k === 'account' && v !== old.account) keys.forEach((x) => { n[x] = ''; }); return n; };
export const depPh = (d, what) => (d.account ? 'No ' + what + ' on this account' : 'Select an account first');

