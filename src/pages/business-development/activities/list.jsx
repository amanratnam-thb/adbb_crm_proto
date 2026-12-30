// The Activity list: title, tabs, columns, filters, report columns (csv), and what the cards show on phones and tablets. See ListPage.jsx.
import React from 'react';
import { Head, Person, km, Pill, join, person } from '../../../components/cells.jsx';
import { visits, fmtDT, GEO_TYPES, OUT_ST } from '../../../data/bdData.js';
import BdVisitForm from './ActivityForm.jsx';

const TYPE = { 'Onsite Visit': 'p-con', 'Field Visit': 'p-con', 'Teams Meeting': 'p-pur', CME: 'p-fu', 'Awareness Session': 'p-fu', Event: 'p-fu', Email: 'p-new', Call: 'p-new' };

export const activitiesList = {
  title: 'Activity', noun: 'Activities', data: visits, create: 'Create Activity', CreateForm: BdVisitForm, statusKey: 'outcomeTab', tabs: ['Checked in', 'Positive', 'Neutral', 'Negative'],
  search: 'Search by type, account, contact', searchOf: (r) => [r.account, r.contact, r.assignee, r.type].join(' '), idPh: 'Search by activity ID',
  dateKey: 'checkIn', dateLabel: 'Check-in date', dateDir: 'past', sort: { key: 'checkIn', dir: -1 },
  filters: [['type', 'Activity type'], ['outcome', 'Outcome'], ['assignee', 'Assignee'], ['account', 'Account']],
  cols: [
    { label: 'Activity', cell: (r, c) => <><Head id={r.id} name={r.account} c={c} /><span className="tags"><span className="tag tg-ln">{r.type}</span></span></>, sort: 'type' },
    { label: 'Contact met', cell: (r) => r.contact },
    { label: 'Assignee', cell: (r) => <Person name={r.assignee} /> },
    { label: 'Check-in', cell: (r) => fmtDT(r.checkIn), sort: 'checkIn' },
    { label: 'Check-out', cell: (r, c) => (r.checkOut ? fmtDT(r.checkOut) : <button className="btn-red" onClick={() => c.checkOut(r)}>{'Check out'}</button>) },
    { label: 'Check-in distance', cell: (r) => (r.distance == null ? <span className="mut">{GEO_TYPES.includes(r.type) ? 'Geofencing off' : '—'}</span> : r.distance > 5 ? <span className="geo" title="More than 5 km from the account location">{km(r.distance)}</span> : km(r.distance)), sort: 'distance' },
    { label: 'Conversion prob.', cell: (r) => (r.conversion == null ? '—' : <span className="pb2"><span className="pbt"><i style={{ width: r.conversion + '%' }} /></span>{r.conversion + '%'}</span>), sort: 'conversion' },
    { label: 'Outcome', cell: (r) => <Pill v={r.outcome} map={OUT_ST} /> }
  ],
  csv: [['Activity ID', (r) => r.id], ['Activity type', (r) => r.type], ['Account', (r) => r.account], ['Contact met', (r) => r.contact], ['Assignee', (r) => r.assignee], ['Check-in', (r) => fmtDT(r.checkIn)], ['Check-out', (r) => (r.checkOut ? fmtDT(r.checkOut) : '')], ['Outcome', (r) => r.outcome], ['Probability of conversion %', (r) => r.conversion], ['Remarks', (r) => r.remarks], ['Next action', (r) => r.nextAction], ['Geofencing', (r) => (GEO_TYPES.includes(r.type) ? (r.geofence ? 'On' : 'Off') : 'Not applicable')], ['Distance (km)', (r) => (r.distance == null ? '' : r.distance.toFixed(1))]],
  mobile: {
    search: [['Summary', (r) => [r.type, r.remarks].join(' '), 'Type or remarks'], ['Account', (r) => r.account], ['Assignee', (r) => r.assignee], ['Activity ID', (r) => r.id, 'e.g. B2BV-00125']],
    card: (r, c) => ({ title: c.embed ? r.type : r.account, id: r.id, tags: c.embed ? [] : [[r.type, TYPE[r.type]]], lines: [join(r.contact, person(r).role), <em>{'Checked in: ' + fmtDT(r.checkIn)}</em>, r.distance != null && r.distance > 5 ? <span className="geo">{r.distance.toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' km from the account'}</span> : null],
      foot: r.checkOut ? { text: 'Checked out: ' + fmtDT(r.checkOut) } : null, side: r.outcome ? <span className={`mt ${OUT_ST[r.outcome]}`}>{r.outcome}</span> : null, action: r.checkOut ? null : { label: 'Check Out', red: true, go: () => c.checkOut(r) } })
  }
};
