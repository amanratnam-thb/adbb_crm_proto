// Pieces shared by the lead details and enrollment details pages.
import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './ui.jsx';

// Progress path: full-width chevrons. steps: [{ label, cls, done, lost, cur }]; cls is done, cur, ok, lost, skip or ''.
// note: short pill on the left, for closed leads.
export function Strip({ steps, note, label }) {
  const list = useRef(null), at = steps.findIndex((s) => s.cur === 'step');
  // On phones the steps scroll sideways: bring the current one into view.
  useEffect(() => { const li = list.current.children[at]; if (li) list.current.scrollLeft = li.offsetLeft - (list.current.clientWidth - li.offsetWidth) / 2; }, [at]);
  return (
    <div className="path">
      {note ? <span className="pill p-inv">{note}</span> : null}
      <ol ref={list} aria-label={label}>
        {steps.map((p) => (
          <li key={p.label} className={p.cls} aria-current={p.cur} title={p.label}>
            {p.done || p.lost ? <Icon name={p.lost ? 'x' : 'check'} size={13} width={3} /> : null}
            <span>{p.label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

// Card with a plain list of labels and values, in one or more columns.
export function InfoCard({ title, cols }) {
  return (
    <section className="sec">
      <h2 className="sh" style={{ margin: 0, boxSizing: 'border-box', cursor: 'default' }}>{title}</h2>
      <dl className="hv">
        {cols.map((col, i) => (
          <div key={i}>{col.map(([label, value]) => <div key={label} className="hv-r"><dt>{label}</dt><dd>{value}</dd></div>)}</div>
        ))}
      </dl>
    </section>
  );
}

// Left-column card with label and value rows. children: footer, such as buttons.
export function SideCard({ title, rows, children }) {
  return (
    <div style={{ background: '#EAF8FC', border: '1px solid #C9EEF7', borderRadius: '6px' }}>
      <div style={{ padding: '14px 18px', borderBottom: '1px solid #C9EEF7', fontSize: '15px', fontWeight: 600 }}>{title}</div>
      <div style={{ padding: '8px 18px 12px' }}>
        {rows.map(([label, value, nowrap]) => (
          <div key={label} className="kv"><span>{label}</span><span title={nowrap ? value : undefined} style={nowrap ? { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } : null}>{value}</span></div>
        ))}
      </div>
      {children}
    </div>
  );
}

const size = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');

// Saved files. Hidden while there are none.
export function Attachments({ files }) {
  if (!files.length) return null;
  return (
    <section className="sec">
      <h2 className="sh" style={{ margin: 0, boxSizing: 'border-box', cursor: 'default' }}>{'Attachments'}</h2>
      <ul className="atl">
        {files.map((f, i) => (
          <li key={i}><Icon name="file" size={14} color="#6B7280" /><a href={f.url} target="_blank" rel="noreferrer">{f.name}</a><span>{size(f.size) + ' · ' + f.on}</span></li>
        ))}
      </ul>
    </section>
  );
}

// "Add attachment" input for the update panels. Files are saved with the rest of the panel.
export function AttachField({ id, files, onChange }) {
  const ref = useRef(null);
  const [over, setOver] = useState(false);
  const add = (list) => onChange(files.concat(Array.from(list).map((f) => ({ name: f.name, size: f.size, url: URL.createObjectURL(f) }))));
  return (
    <div className="fl">
      <label htmlFor={id}>{'Add Attachment'}</label>
      <button type="button" className={`atb ${over ? 'on' : ''}`} onClick={() => ref.current.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}>
        <Icon name="upload" size={14} />{'Choose files or drop them here'}
      </button>
      <input ref={ref} id={id} type="file" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
      {files.length ? (
        <ul className="atl in-f">
          {files.map((f, i) => (
            <li key={i}><Icon name="file" size={14} color="#6B7280" /><b>{f.name}</b><span>{size(f.size)}</span>
              <button type="button" aria-label={'Remove ' + f.name} onClick={() => onChange(files.filter((_, k) => k !== i))}><Icon name="x" size={14} /></button></li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

// Entries can also have a tag, lines [[label, value]] and a link { label, go }. scroll: limits the height.
export function AuditTrail({ history, title = 'Audit Trail', scroll }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="sec hist">
      <button className={`sh ${open ? '' : 'cl'}`} aria-expanded={open} onClick={() => setOpen(!open)}>
        {title}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m18 15-6-6-6 6" /></svg>
      </button>
      {open ? (
        <div style={scroll ? { maxHeight: '640px', overflowY: 'auto' } : null}><ol className="au">
          {history.map((e, i) => (
            <li key={i} className={`ai ${e.top}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '12px', color: '#6B7280' }}>
                <span><b style={{ fontWeight: 600, color: '#374151' }}>{e.d}</b>{' · '}{e.t}</span>
                <span style={{ fontStyle: 'italic', whiteSpace: 'nowrap' }}>{'by '}{e.by}</span>
              </div>
              <div className="ac">
                {e.ti ? <span style={{ fontSize: '13px', fontWeight: 500 }}>{e.tag ? <span className="au-t">{e.tag}</span> : null}{e.ti}</span> : null}
                {(e.lines || []).map(([k, v]) => <span key={k} style={{ fontSize: '12px', color: '#4B5563' }}>{k}{': '}<b style={{ fontWeight: 600, color: '#111827' }}>{v || '—'}</b></span>)}
                {e.fl ? <span style={{ fontSize: '12px', color: '#4B5563' }}>{e.fl}{': '}<b style={{ fontWeight: 600, color: '#111827' }}>{e.fv}</b></span> : null}
                <span style={{ fontSize: '12px', fontStyle: 'italic', color: '#6B7280' }}>{e.rm}</span>
                {e.link ? <button type="button" className="lk2" style={{ padding: 0, alignSelf: 'flex-start' }} onClick={e.link.go}>{e.link.label}</button> : null}
              </div>
            </li>
          ))}
        </ol></div>
      ) : null}
    </section>
  );
}

export function Tabs({ tabs, value, onChange, label }) {
  return (
    <div role="tablist" aria-label={label} style={{ display: 'flex', padding: '0 20px', borderBottom: '1px solid #E5E7EB', overflowX: 'auto' }}>
      {tabs.map(([id, text]) => <button key={id} role="tab" className={`tab ${value === id ? 'on' : ''}`} aria-selected={value === id} onClick={(e) => { onChange(id); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest' }); }}>{text}</button>)}
    </div>
  );
}

export function EmptyTab({ title, text }) {
  return <div className="tab-e"><b>{title}</b><span>{text}</span></div>;
}

export function Transactions({ txs, name }) {
  if (!txs.length) return <EmptyTab title="No transactions yet" text={'Bookings and payments for ' + name + ' will show here.'} />;
  return (
    <div className="dt-b" style={{ padding: '20px' }}>
      <div style={{ border: '1px solid #E5E7EB', borderRadius: '8px', overflowX: 'auto' }}>
        <table className="t" style={{ minWidth: '760px' }}>
          <thead><tr>
            <th scope="col" style={{ width: '16%' }}>{'Reference'}</th><th scope="col" style={{ width: '14%' }}>{'Date'}</th><th scope="col" style={{ width: '38%' }}>{'Description'}</th>
            <th scope="col" style={{ width: '16%', textAlign: 'right' }}>{'Amount'}</th><th scope="col" style={{ width: '16%' }}>{'Status'}</th>
          </tr></thead>
          <tbody>
            {txs.map((x) => (
              <tr key={x.ref}><td className="num">{x.ref}</td><td>{x.date}</td><td>{x.desc}</td><td className="num" style={{ textAlign: 'right' }}>{x.amt}</td><td><span className={`pill ${x.cls}`}>{x.status}</span></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ActivityHistory({ history }) {
  return (
    <div className="tl">
      {history.map((e, i) => (
        <div key={i} className="ah" style={{ display: 'grid', gridTemplateColumns: '24px 96px minmax(0, 1fr)', gap: '16px', alignItems: 'start', marginBottom: '24px' }}>
          <span className={`nd ${e.top}`}><i /></span>
          <div style={{ paddingTop: '12px' }}>
            <div style={{ fontSize: '15px', fontWeight: 500 }}>{e.d}</div>
            <div style={{ fontSize: '13px', color: '#4B5563', marginTop: '6px' }}>{e.t}</div>
          </div>
          <div className="hc">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
              {e.ti ? <span style={{ fontSize: '15px', fontWeight: 500 }}>{e.ti}</span> : null}
              {e.fl ? <span style={{ fontSize: '13px', color: '#4B5563' }}>{e.fl}{': '}<b style={{ fontWeight: 600, color: '#111827' }}>{e.fv}</b></span> : null}
              <span style={{ fontSize: '12px', fontStyle: 'italic', color: '#4B5563', whiteSpace: 'nowrap' }}>{'by '}{e.by}</span>
            </div>
            <span className="rm">{'Remarks: '}{e.rm}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
