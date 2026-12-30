// Send Report button and its modal. Reports only go out by email; sending is simulated, as there is no backend.
// report: { noun, rows, dateOf(row), label, dir, range }. rows match the list's filters except its date range,
// which only pre-selects the dates here.
import React, { useState } from 'react';
import Dialog from './Dialog.jsx';
import { EMAIL_OK, Field } from './form.jsx';
import { Icon } from './ui.jsx';
import { TODAY } from '../data/bdData.js';
import { RANGES } from '../data/ranges.js';
import { useCrm } from '../store/context.js';

const PERSONAL = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|aol|proton|protonmail|gmx)\.[a-z.]+$/i;
const day = (n) => { const d = new Date(TODAY); d.setDate(d.getDate() + n); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-'); };
const datesOf = (r) => (r === 'all' ? ['', ''] : r === 'today' ? [day(0), day(0)] : r === 'overdue' ? ['', day(-1)] : r[0] === 'p' ? [day(-r.slice(1)), day(0)] : [day(0), day(+r.slice(1))]);

function ReportForm({ report, onClose, onSent }) {
  const { user } = useCrm(), { noun, rows, dateOf, label, dir } = report;
  const [email, setEmail] = useState(user.email), [[from, to], setDates] = useState(() => datesOf(report.range || 'all')), [tried, setTried] = useState(false);
  const mail = email.trim();
  const mailErr = !mail ? 'Enter an email ID' : !EMAIL_OK(mail) ? 'Enter a valid email ID' : PERSONAL.test(mail) ? 'Use your official email ID, not a personal one' : '';
  const dateErr = from && to && from > to ? 'The start date is after the end date' : '';
  const start = from && new Date(from + 'T00:00'), end = to && new Date(to + 'T23:59:59');
  const n = dateErr ? 0 : rows.filter((r) => { if (!start && !end) return true; const d = dateOf(r); return !!d && (!start || d >= start) && (!end || d <= end); }).length;
  const one = noun.replace(/ies$/, 'y').replace(/s$/, '');
  const submit = (e) => { e.preventDefault(); setTried(true); if (!mailErr && !dateErr && n) onSent('Report with ' + n + ' ' + (n === 1 ? one : noun).toLowerCase() + ' sent to ' + mail); };
  return (
    <Dialog title="Send Report" size="sm" onClose={onClose} onSubmit={submit} footer={<button type="submit" className="btn">{'Send Report'}</button>}>
      <div className="sr">
        <Field id="sr-mail" label="Official Email ID" req>
          <input id="sr-mail" type="email" autoComplete="email" className={`in ${tried && mailErr ? 'bad' : ''}`} placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          {tried && mailErr ? <span className="ferr" role="alert">{mailErr}</span> : null}
        </Field>
        <div className="fl" role="group" aria-label={label}>
          <span className="sr-l">{'Date Range (' + label + ')'}</span>
          <div className="sr-c">{RANGES[dir].map(([k, l]) => { const d = datesOf(k), on = d[0] === from && d[1] === to; return <button key={k} type="button" className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => setDates(d)}>{l}</button>; })}</div>
        </div>
        <div className="sr-d">
          <Field id="sr-from" label="From"><input id="sr-from" type="date" className={`in ${dateErr ? 'bad' : ''}`} value={from} onChange={(e) => setDates([e.target.value, to])} /></Field>
          <Field id="sr-to" label="To"><input id="sr-to" type="date" className={`in ${dateErr ? 'bad' : ''}`} value={to} onChange={(e) => setDates([from, e.target.value])} /></Field>
        </div>
        {dateErr ? <span className="ferr" role="alert">{dateErr}</span> : n
          ? <span className="fl-h" role="status">{n + ' ' + (n === 1 ? one : noun).toLowerCase() + ' will be included. Search and filters on the list also apply.'}</span>
          : <span className="ferr" role="status">{'There is nothing to send for these dates. Choose a wider range.'}</span>}
      </div>
    </Dialog>
  );
}

export default function SendReport({ className, report, toast }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" onClick={() => setOpen(true)}><Icon name="mail" size={className === 'tb' ? 14 : 16} />{'Send Report'}</button>
      {open ? <ReportForm report={report} onClose={() => setOpen(false)} onSent={(m) => { setOpen(false); toast(m); }} /> : null}
    </>
  );
}
