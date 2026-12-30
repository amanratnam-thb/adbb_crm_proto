// The Deals list: title, tabs, columns, filters, report columns (csv), and what the cards show on phones and tablets. See ListPage.jsx.
import React from 'react';
import { Head, Pill, Person, Tags, join } from '../../../components/cells.jsx';
import { deals, STAGES, STAGE_ST, SUB_ST, fmtD, fmtDT } from '../../../data/bdData.js';
import BdDealForm from './DealForm.jsx';
import { recordPath } from '../../../routing/paths.js';

export const dealsList = {
  to: (r) => recordPath('bd', 'deals', r.id),
  title: 'Deals', noun: 'Deals', data: deals, create: 'Create Deal', CreateForm: BdDealForm, statusKey: 'stage', tabs: STAGES,
  search: 'Search by deal name, account', searchOf: (r) => [r.name, r.account].join(' '), idPh: 'Search by deal ID',
  dateKey: 'close', dateLabel: 'Expected close', dateDir: 'future', sort: { key: 'created', dir: -1 },
  filters: [['stage', 'Deal stage'], ['sub', 'Deal sub-status'], ['type', 'Deal type'], ['unit', 'Operating unit'], ['currency', 'Currency'], ['assignee', 'Assignee'], ['lines', 'Service line'], ['account', 'Account']],
  cols: [
    { label: 'Deal', cell: (r, c) => <Head id={r.id} name={r.name} c={c} /> },
    { label: 'Stage', cell: (r) => <Pill v={r.stage} map={STAGE_ST} />, sort: 'stage' },
    { label: 'Sub-status', cell: (r) => <Pill v={r.sub} map={SUB_ST} />, sort: 'sub' },
    { label: 'Account', cell: (r) => <b className="wrap" style={{ fontWeight: 600 }}>{r.account}</b> },
    { label: 'Deal type', cell: (r) => r.type },
    { label: 'Operating unit', cell: (r) => r.unit },
    { label: 'Value', cell: (r) => <span className="num">{r.value == null ? '—' : r.currency + ' ' + r.value.toLocaleString('en-US')}</span>, sort: 'valueUsd' },
    { label: 'Expected close', cell: (r) => fmtD(r.close), sort: 'close' },
    { label: 'Assignee', cell: (r) => <Person name={r.assignee} /> },
    { label: 'Win prob.', cell: (r) => r.prob == null ? '—' : <span className="pb2"><span className="pbt"><i style={{ width: r.prob + '%' }} /></span>{r.prob + '%'}</span>, sort: 'prob' },
    { label: 'Service lines', cell: (r) => <Tags items={r.lines} /> },
    { label: 'Created at', cell: (r) => fmtDT(r.created), sort: 'created' }
  ],
  csv: [['Deal ID', (r) => r.id], ['Deal', (r) => r.name], ['Account', (r) => r.account], ['Stage', (r) => r.stage], ['Sub-status', (r) => r.sub], ['Type', (r) => r.type], ['Operating unit', (r) => r.unit], ['Currency', (r) => r.currency], ['Value', (r) => r.value], ['Expected close', (r) => fmtD(r.close)], ['Assignee', (r) => r.assignee], ['Win probability %', (r) => r.prob], ['Service lines', (r) => r.lines.join('; ')], ['Created', (r) => fmtDT(r.created)]],
  mobile: {
    search: [['Deal name', (r) => r.name], ['Account name', (r) => r.account], ['Deal ID', (r) => r.id, 'e.g. B2BD-00103']],
    card: (r, c) => ({ title: c.embed ? r.name : r.account, id: r.id, tags: [[r.stage, STAGE_ST[r.stage]], [r.sub, SUB_ST[r.sub]]], lines: [c.embed ? null : 'Deal: ' + r.name, join('Type: ' + r.type, r.value == null ? null : 'Value: ' + r.currency + ' ' + r.value.toLocaleString('en-US'))],
      foot: { text: 'Expected close: ' + fmtD(r.close) }, side: r.prob == null ? null : <span className="mc-v" title="Win probability">{r.prob + '%'}</span> })
  }
};
