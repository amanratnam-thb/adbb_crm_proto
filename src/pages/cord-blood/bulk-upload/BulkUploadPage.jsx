// Bulk Upload for Cord Blood Operations. Files are really checked here: one error rejects the whole file,
// otherwise the records are created. The Output file lists the result of every row.
import React, { useRef, useState } from 'react';
import { useMedia, CARDS, MobileHead } from '../../../components/MobileList.jsx';
import { EMAIL_OK } from '../../../components/form.jsx';
import { Icon, Pager } from '../../../components/ui.jsx';
import { ME, TODAY, fmtDT } from '../../../data/bdData.js';
import { contactsByPhone, addContact } from '../../../data/contacts.js';
import { HOSPITALS, SOURCES, SUBS, AGENTS } from '../../../data/leads.js';
import { localDigits } from '../../../data/phone.js';
import { useCrm } from '../../../store/context.js';

const MAX_ROWS = 1000;
// DD/MM/YYYY to YYYY-MM-DD, or '' when it isn't a real date.
const isoDate = (s) => {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s); if (!m) return '';
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : '';
};
const PHONE = { check: (v) => (localDigits(v, '+971').length === 9 ? '' : 'must be a UAE mobile number, such as 971501234567'), hint: 'UAE mobile number with 971' };
const EMAIL = { check: (v) => (EMAIL_OK(v) ? '' : 'is not a valid email'), hint: 'Email address' };
const DATE = { check: (v) => (isoDate(v) ? '' : 'must be a date as DD/MM/YYYY'), hint: 'Date as DD/MM/YYYY' };
const TEXT = { check: () => '', hint: 'Text' };
const list = (opts) => ({ check: (v) => (opts.includes(v) ? '' : 'must be one of: ' + opts.join(', ')), hint: 'One of: ' + opts.join(', ') });

// Column: [name, type, required, example]
const PROFILES = {
  Leads: {
    cols: [['phone', PHONE, 1, '971508124460'], ['full_name', TEXT, 1, 'Mouza Al Shehhi'], ['emirates_id', TEXT, 0, '784-1995-3308214-7'], ['email', EMAIL, 0, 'mouza.alshehhi@example.com'], ['banking_type', list(['Private', 'Public']), 0, 'Private'],
      ['hospital', list(HOSPITALS), 0, 'Corniche Hospital'], ['edd', DATE, 0, '14/02/2027'], ['lead_source', list(SOURCES), 1, 'Website'], ['lead_status', list(Object.keys(SUBS)), 1, 'New'],
      ['lead_sub_status', { check: () => '', hint: Object.keys(SUBS).map((k) => k + ': ' + SUBS[k].join(', ')).join('. ') }, 1, 'Enquiry'], ['priority', list(['High', 'Medium', 'Low']), 1, 'High'], ['assigned_to', list(AGENTS), 0, ME]],
    row: (r) => (SUBS[r.lead_status] && r.lead_sub_status && !SUBS[r.lead_status].includes(r.lead_sub_status) ? ['lead_sub_status must be one of: ' + SUBS[r.lead_status].join(', ')] : []),
    create: (r, addLead) => {
      const digits = localDigits(r.phone, '+971');
      const c = contactsByPhone('+971', digits).find((x) => x.name.toLowerCase() === r.full_name.toLowerCase()) || addContact({ code: '+971', digits, name: r.full_name, eid: r.emirates_id, email: r.email });
      return addLead({ code: '+971', digits, contactId: c.id, name: c.name, mrn: c.mrn, eid: r.emirates_id || c.eid, email: r.email || c.email, lang: 'English', banking: r.banking_type, hospital: r.hospital, edd: isoDate(r.edd),
        source: r.lead_source, status: r.lead_status, subStatus: r.lead_sub_status, priority: r.priority, assignee: r.assigned_to }).lid;
    }
  }
};

function parseCsv(text) {
  const rows = []; let row = [], cell = '', quoted = false;
  const s = text.replace(/^\ufeff/, '');
  const endCell = () => { row.push(cell.trim()); cell = ''; }, endRow = () => { endCell(); if (row.some(Boolean)) rows.push(row); row = []; };
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quoted) { if (ch === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') quoted = false; else cell += ch; }
    else if (ch === '"') quoted = true;
    else if (ch === ',') endCell();
    else if (ch === '\n') endRow();
    else if (ch !== '\r') cell += ch;
  }
  endRow();
  return rows;
}
const toCsv = (rows) => '\ufeff' + rows.map((r) => r.map((v) => (/[",\n]/.test(v) ? '"' + String(v).replace(/"/g, '""') + '"' : v)).join(',')).join('\n');
function download(name, content, type) {
  const a = document.createElement('a'), url = URL.createObjectURL(content instanceof Blob ? content : new Blob([content], { type: (type || 'text/csv') + ';charset=utf-8' }));
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Returns { rows, output, created } or, when anything is wrong, created: 0 and the reasons in output.
function run(profile, text, addLead) {
  const p = PROFILES[profile], names = p.cols.map((c) => c[0]), all = parseCsv(text), head = (all[0] || []).map((h) => h.toLowerCase()), body = all.slice(1);
  const reject = (lines, reason) => ({ rows: body.length, created: 0, output: [['row', 'result']].concat(lines), reason });
  const missing = names.filter((n) => !head.includes(n)), extra = head.filter((h) => !names.includes(h));
  if (!all.length) return reject([['', 'The file is empty']], 'The file is empty');
  if (missing.length || extra.length) return reject([['1', (missing.length ? 'Missing columns: ' + missing.join(', ') + '. ' : '') + (extra.length ? 'Unknown columns: ' + extra.join(', ') : '')]], 'The columns don’t match the template');
  if (!body.length) return reject([['', 'No rows below the header']], 'There are no rows below the header');
  if (body.length > MAX_ROWS) return reject([['', 'More than ' + MAX_ROWS + ' rows']], 'The file has more than ' + MAX_ROWS + ' rows');
  const recs = body.map((r) => head.reduce((m, h, i) => { m[h] = r[i] || ''; return m; }, {}));
  const errs = recs.map((r) => p.cols.map(([n, type, req]) => (!r[n] ? (req ? n + ' is required' : '') : (type.check(r[n]) ? n + ' ' + type.check(r[n]) : ''))).filter(Boolean).concat(p.row(r)));
  const bad = errs.filter((e) => e.length).length;
  if (bad) return reject(errs.map((e, i) => [String(i + 2), e.length ? e.join('; ') : 'No errors, not created because the file was rejected']), bad + (bad === 1 ? ' row has' : ' rows have') + ' errors');
  // Created last to first, so the first row of the file ends up at the top of the list.
  const ids = recs.slice().reverse().map((r) => p.create(r, addLead)).reverse();
  return { rows: body.length, created: ids.length, output: [['row', 'result', 'id']].concat(ids.map((x, i) => [String(i + 2), 'Created', String(x)])) };
}

const ago = (d, h, m) => new Date(2026, 11, 16 - d, h, m);
// Upload history. Kept outside the component so it survives moving between pages.
const history = [
  { profile: 'Leads', at: ago(1, 15, 20), by: ME, file: 'corniche_antenatal_leads_dec.csv', rows: 42, created: 42 },
  { profile: 'Leads', at: ago(1, 14, 55), by: ME, file: 'corniche_antenatal_leads_dec.csv', rows: 42, created: 0 },
  { profile: 'Leads', at: ago(5, 11, 10), by: 'Khalid Al Marri', file: 'danat_expo_leads.csv', rows: 118, created: 118 },
  { profile: 'Leads', at: ago(12, 9, 45), by: 'Sara Al Hosani', file: 'al_ain_awareness_day.csv', rows: 67, created: 0 }
];

export default function BulkUploadPage() {
  const { addLead, openProf: onProfile } = useCrm();
  const small = useMedia(CARDS);
  const profile = 'Leads';
  const [drag, setDrag] = useState(false);
  const [res, setRes] = useState(null); // result of the last upload
  const [pg, setPg] = useState({ page: 1, size: 10 });
  const input = useRef(null);
  const cols = PROFILES[profile].cols, one = profile.toLowerCase(), base = one.slice(0, -1) + '_bulk_upload';

  const take = (files) => {
    const f = files && files[0]; if (!f) return;
    if (files.length > 1) return setRes({ bad: true, msg: 'Upload one file at a time.' });
    if (!/\.csv$/i.test(f.name)) return setRes({ bad: true, msg: f.name + ' was not uploaded. Only .csv files are allowed.' });
    f.text().then((text) => {
      const r = run(profile, text, addLead), n = new Date(), at = new Date(TODAY); at.setHours(n.getHours(), n.getMinutes(), n.getSeconds());
      history.unshift({ profile, at, by: ME, file: f.name, rows: r.rows, created: r.created, output: toCsv(r.output), source: f });
      setPg((x) => ({ page: 1, size: x.size }));
      setRes(r.created ? { msg: f.name + ' uploaded. ' + r.created + ' ' + (r.created === 1 ? one.slice(0, -1) : one) + ' created.' } : { bad: true, msg: f.name + ' was rejected and nothing was created. ' + r.reason + '. Download the output file below for details.' });
    });
  };
  const readme = () => download(base + '_readme.txt', ['BULK UPLOAD ' + profile.toUpperCase(), '', 'One .csv file at a time, up to ' + MAX_ROWS + ' rows. Keep the header row as it is.', 'Replace the example row in the template with your own data.', 'One error in the file rejects the complete upload.', '', 'COLUMNS', '']
    .concat(cols.map(([n, t, req]) => n + (req ? ' (required)' : ' (optional)') + '\r\n  ' + t.hint)).join('\r\n'), 'text/plain');
  const template = () => download(base + '_template.csv', toCsv([cols.map((c) => c[0]), cols.map((c) => c[3])]));

  const mine = history.filter((h) => h.profile === profile), pages = Math.max(1, Math.ceil(mine.length / pg.size)), page = Math.min(pg.page, pages), from = (page - 1) * pg.size;
  const pager = { total: mine.length, page, pages, size: pg.size, from: mine.length ? from + 1 : 0, to: Math.min(from + pg.size, mine.length), nums: Array.from({ length: pages }, (_, i) => i + 1), go: (n) => setPg({ page: n, size: pg.size }), setSize: (n) => setPg({ page: 1, size: n }) };
  const file = (h, kind) => (
    <button type="button" className="bu-d" aria-label={'Download ' + kind + ' file for ' + h.file} title={h.source ? undefined : 'Sample entry, no file attached'} disabled={!h.source}
      onClick={() => (kind === 'output' ? download(h.file.replace(/\.csv$/i, '') + '_output.csv', h.output) : download(h.file, h.source))}><Icon name="download" size={16} /></button>
  );

  return (
    <>
      {small ? <MobileHead title="Bulk Upload" profile={onProfile} /> : (
      <div className="ph-bar" style={{ paddingBottom: '14px' }}>
        <div className="ph-row">
          <h1 className="h1">{'Bulk Upload'}</h1>
        </div>
      </div>
      )}
      <div className="bu">
        <div className="bu-g">
          <section className="bu-c">
            <div className="bu-h"><span className="bu-i"><Icon name="download" size={18} /></span><div><h2>{'Download the Bulk Upload ' + profile + ' template'}</h2><p>{'CSV template with configured fields and picklist values'}</p></div></div>
            <div className="bu-w">
              <span className="lab">{'What’s included in this template'}</span>
              <ul>
                {['Every column the system accepts, with an example row.', 'The Read Me file lists the data type and accepted values for each field.', 'If there’s even one error in the file, the complete upload is rejected to keep the data accurate.'].map((t) => <li key={t}><Icon name="check" size={14} color="#0E7490" />{t}</li>)}
              </ul>
            </div>
            <div className="bu-f">
              <button type="button" className="btn2" style={{ borderColor: '#1AB4D8', color: '#0E7490' }} onClick={readme}><Icon name="download" size={14} />{'Download Read Me'}</button>
              <button type="button" className="btn" onClick={template}><Icon name="download" size={14} />{'Download template (.csv)'}</button>
            </div>
          </section>
          <section className="bu-c">
            <div className="bu-h"><span className="bu-i"><Icon name="upload" size={18} /></span><div><h2>{'Upload the Bulk Upload ' + profile + ' template'}</h2><p>{'.csv only, one file at a time, up to ' + MAX_ROWS + ' rows'}</p></div></div>
            <div className={`drop ${drag ? 'on' : ''}`} style={{ flex: 1, cursor: 'default' }} onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files); }}>
              <span className="bu-i"><Icon name="upload" size={18} /></span>
              <b>{'Drop your file here'}</b>
              <span>{'Files with formatting errors or incorrect data are rejected in full.'}</span>
              <button type="button" className="btn2" style={{ marginTop: '6px' }} onClick={() => input.current.click()}>{'Choose file'}</button>
              <input ref={input} type="file" accept=".csv" aria-label="Choose a CSV file" hidden onChange={(e) => { take(e.target.files); e.target.value = ''; }} />
            </div>
            {res ? <div className={`bu-r ${res.bad ? 'bad' : ''}`} role={res.bad ? 'alert' : 'status'}><Icon name={res.bad ? 'alert' : 'check'} size={14} />{res.msg}</div> : null}
          </section>
        </div>
        <section className="bu-c" style={{ padding: 0, gap: 0 }}>
          <div className="bu-h" style={{ padding: '14px 20px', alignItems: 'center' }}>
            <span className="bu-i"><Icon name="clock" size={18} /></span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}><h2>{'Past Uploads'}</h2><p>{'Upload history for ' + one}</p></div>
            <Pager pager={pager} />
          </div>
          <div style={{ overflowX: 'auto', borderTop: '1px solid #E5E7EB' }}>
            <table className="t">
              <thead><tr>{['Sr No', 'Uploaded On', 'Uploaded By', 'File', 'Rows', 'Records Created', 'Output File', 'Source File', 'Status'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
              <tbody>
                {mine.slice(from, from + pg.size).map((h, i) => (
                  <tr key={mine.length - from - i}>
                    <td className="num" style={{ color: '#6B7280' }}>{from + i + 1}</td><td>{fmtDT(h.at)}</td><td>{h.by}</td><td><b style={{ fontWeight: 500 }}>{h.file}</b></td><td className="num">{h.rows}</td><td className="num">{h.created}</td>
                    <td>{file(h, 'output')}</td><td>{file(h, 'source')}</td><td><span className={`pill ${h.created ? 'p-con' : 'p-den'}`}>{h.created ? 'Completed' : 'Rejected'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
