// Kit dispatch for an enrollment: the Create Dispatch drawer and the Dispatch card in the left column.
import React, { useEffect, useState } from 'react';
import { Field } from '../../../components/form.jsx';
import { Icon } from '../../../components/ui.jsx';

export function DispatchCard({ dispatches }) {
  return (
    <div className="dsp">
      <div className="dsp-h"><Icon name="truck" size={16} color="#0E7490" />{'Dispatch'}{dispatches.length > 1 ? <span className="tag tg-flag">{dispatches.length}</span> : null}</div>
      {dispatches.length ? dispatches.map((x, i) => (
        <div key={i} className="dsp-i">
          <div className="dsp-k"><span>{x.kits.length > 1 ? 'Kit Numbers' : 'Kit Number'}</span><div>{x.kits.map((k) => <b key={k} className="num">{k}</b>)}</div></div>
          <div className="kv"><span>{'Driver'}</span><span>{x.driver}</span></div>
          <div className="kv"><span>{'Handed Off'}</span><span>{x.atD}</span></div>
        </div>
      )) : <div className="dsp-e">{'No kit dispatched yet'}</div>}
    </div>
  );
}

export function CreateDispatch({ e, usedKits, now, onClose, onSave }) {
  const [d, setD] = useState({ kits: [''], driver: '', date: now.date, time: now.time });
  const [tried, setTried] = useState(false);
  const set = (k) => (ev) => { const val = ev.target.value; setD((x) => Object.assign({}, x, { [k]: val })); };
  const setKits = (f) => setD((x) => Object.assign({}, x, { kits: f(x.kits) }));
  useEffect(() => { const k = (ev) => { if (ev.key === 'Escape') onClose(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [onClose]);

  const kits = d.kits.map((k) => k.trim().toUpperCase());
  const kitErr = kits.map((k, i) => (!k ? 'Enter a kit number' : (kits.indexOf(k) < i ? 'This kit number is already in the list' : (usedKits.includes(k) ? 'This kit has already been dispatched' : ''))));
  const err = { driver: d.driver.trim() ? '' : 'Enter the driver name', date: d.date ? '' : 'Pick the handoff date', time: d.time ? '' : 'Pick the handoff time' };
  const ok = !kitErr.some(Boolean) && !Object.values(err).some(Boolean);
  const msg = (m) => (tried && m ? <span className="ferr" role="alert">{m}</span> : null);
  const submit = (ev) => { ev.preventDefault(); setTried(true); if (ok) onSave({ kits, driver: d.driver.trim(), date: d.date, time: d.time }); };
  const cls = (m) => `in ${tried && m ? 'bad' : ''}`;
  const pad = { paddingRight: '12px' };

  return (
    <div className="ov dr" onMouseDown={(ev) => { if (ev.target === ev.currentTarget) onClose(); }}>
      <form className="md dr" style={{ maxWidth: '480px' }} role="dialog" aria-modal="true" aria-labelledby="dsp-title" onSubmit={submit} noValidate>
        <div className="cl-hd">
          <div>
            <h2 id="dsp-title">{'Create Dispatch'}</h2>
            <span className="meta">{e.name + ' · ' + e.id}</span>
          </div>
          <button type="button" className="ib" aria-label="Close" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        <div className="dr-bd" style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <Field id="dsp-k0" label="Sample Kit Numbers" req action={<button type="button" className="fl-a" onClick={() => setKits((x) => x.concat(''))}><Icon name="plus" size={12} />{'Add kit'}</button>}>
            {d.kits.map((k, i) => (
              <React.Fragment key={i}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input id={'dsp-k' + i} className={cls(kitErr[i])} style={pad} aria-label={'Kit number ' + (i + 1)} placeholder="KIT-26-XXXX" autoComplete="off" autoFocus={i === d.kits.length - 1} value={k}
                    onChange={(ev) => { const val = ev.target.value; setKits((x) => x.map((y, n) => (n === i ? val : y))); }} />
                  {d.kits.length > 1 ? <button type="button" className="ib" style={{ flex: 'none', height: '40px' }} aria-label={'Remove kit ' + (i + 1)} onClick={() => setKits((x) => x.filter((_, n) => n !== i))}><Icon name="x" size={14} /></button> : null}
                </div>
                {msg(kitErr[i])}
              </React.Fragment>
            ))}
          </Field>
          <Field id="dsp-dr" label="Driver Name" req>
            <input id="dsp-dr" className={cls(err.driver)} style={pad} placeholder="Full name" autoComplete="off" value={d.driver} onChange={set('driver')} />{msg(err.driver)}
          </Field>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '16px' }}>
            <Field id="dsp-d" label="Handoff Date" req><input id="dsp-d" type="date" className={cls(err.date)} style={pad} value={d.date} onChange={set('date')} />{msg(err.date)}</Field>
            <Field id="dsp-t" label="Handoff Time" req><input id="dsp-t" type="time" className={cls(err.time)} style={pad} value={d.time} onChange={set('time')} />{msg(err.time)}</Field>
          </div>
        </div>
        <div style={{ padding: '14px 24px', borderTop: '1px solid #E5E7EB', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="button" className="btn2" onClick={onClose}>{'Cancel'}</button>
          <button type="submit" className="btn">{'Save Dispatch'}</button>
        </div>
      </form>
    </div>
  );
}
