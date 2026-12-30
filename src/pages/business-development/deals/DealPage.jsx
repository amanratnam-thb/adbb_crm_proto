// Deal details (Business Development): stage and sub-status up top, deal information, and the Update Deal panel.
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMedia, CARDS } from '../../../components/MobileList.jsx';
import UpdatePanel from '../../../components/UpdatePanel.jsx';
import { useForm, pct, day } from '../../../components/bdFormKit.jsx';
import { Field, Pick } from '../../../components/form.jsx';
import { AttachField, SideCard, Tabs, ActivityHistory, Strip, InfoCard, Attachments, AuditTrail } from '../../../components/parts.jsx';
import { Icon } from '../../../components/ui.jsx';
import { fmtD, fmtDT, ME, STAGES, subsFor, probOf, accounts, contacts, TODAY, toUsd, DEAL_TYPES, UNITS, CURRENCIES, ASSIGNEES, STAGE_ST, SUB_ST, deals } from '../../../data/bdData.js';
import NotFoundPage from '../../NotFoundPage.jsx';
import { useTabs, useOpenRecord, useBack } from '../../../routing/hooks.jsx';
import { recordPath, listPath } from '../../../routing/paths.js';

const TABS = [['details', 'Deal Details'], ['act', 'Activity History', 'activity']];
const money = (cur, n) => (n == null ? '—' : cur + ' ' + n.toLocaleString('en-US'));
const isoDay = (d) => (d ? [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-') : '');
const perc = (n) => (n == null ? '—' : n + '%');
const entry = (at, o) => Object.assign({ at: new Date(at), d: fmtD(at), t: fmtDT(at).slice(fmtD(at).length + 1), by: ME }, o);
const historyOf = (r) => (r.history || []).concat(entry(r.created, { by: r.createdBy || r.assignee, ti: 'Deal created', rm: r.remarks || 'No remarks' })).map((h, i) => Object.assign({}, h, { top: i ? '' : 'top' }));
const pathOf = (r) => {
  const at = STAGES.indexOf(r.stage);
  return STAGES.map((label, i) => {
    if (i < at) return { label, cls: 'done', done: true };
    if (i > at) return { label, cls: '' };
    const end = label === 'Closed' && (r.sub === 'Won' || r.sub === 'Lost');
    return { label: end ? 'Closed: ' + r.sub : label, cls: end ? (r.sub === 'Won' ? 'ok' : 'lost') : 'cur', done: end && r.sub === 'Won', lost: end && r.sub === 'Lost', cur: 'step' };
  });
};

function DealDetail({ deal: r }) {
  const base = recordPath('bd', 'deals', r.id), [tab, setTab] = useTabs(base, TABS), openRec = useOpenRecord(), back = useBack(listPath('bd', 'deals'));
  const [savedD, setSavedD] = useState(null);
  const small = useMedia(CARDS);
  const f = useForm('du', {
    stage: r.stage, sub: r.sub, unit: r.unit, currency: r.currency, value: r.value == null ? '' : String(r.value), prob: r.prob == null ? '' : String(r.prob), close: isoDay(r.close), assignee: r.assignee, files: []
  }, (d) => ({ stage: d.stage ? '' : 'Select a stage', sub: d.sub ? '' : 'Select a sub-status', unit: d.unit ? '' : 'Select an operating unit', prob: pct(d.prob) }),
  (n, k, v, old) => { if (k === 'stage' && !subsFor(v).includes(n.sub)) n.sub = ''; if ((k === 'stage' || k === 'sub') && (old.prob === '' || old.prob === probOf(old.stage, old.sub))) n.prob = probOf(n.stage, n.sub); return n; });
  const { d } = f, acc = accounts.find((a) => a.name === r.account) || {}, con = contacts.find((c) => c.id === r.contactId), history = historyOf(r);

  const save = () => {
    f.setTried(true); if (f.bad.length) return false;
    const next = { stage: d.stage, sub: d.sub, unit: d.unit, currency: d.currency, value: d.value === '' ? null : +d.value, prob: d.prob === '' ? null : +d.prob, close: isoDay(r.close) === d.close ? r.close : day(d.close), assignee: d.assignee };
    const show = (x) => [['Deal stage', x.stage], ['Deal sub-status', x.sub], ['Operating unit', x.unit], ['Currency', x.currency], ['Deal value', money(x.currency, x.value)], ['Win probability', perc(x.prob)], ['Expected close', fmtD(x.close)], ['Assignee', x.assignee]];
    const was = show(r), log = show(next).map(([k, v], i) => [k, was[i][1], v]).filter(([, a, b]) => a !== b).map(([k, a, b]) => entry(TODAY, { fl: k, fv: a + ' → ' + b, rm: 'Updated from the deal page' }));
    if (d.files.length) log.push(entry(TODAY, { fl: 'Attachment', fv: d.files.map((x) => x.name).join(', '), rm: 'Added from the deal page' }));
    if (acc.name) acc.openDeals += (next.stage !== 'Closed') - (r.stage !== 'Closed');
    Object.assign(r, next, { valueUsd: toUsd(next.currency, next.value), files: (r.files || []).concat(d.files.map((x) => Object.assign({ on: fmtD(TODAY) }, x))), history: log.concat(r.history || []) });
    const n = Object.assign({}, d, { files: [] });
    f.setD(n); f.setTried(false); setSavedD(n);
    return true;
  };

  const update = (
    <UpdatePanel base={base} title="Update Deal" small={small} basis={270} save={save} saved={savedD === d} note="Deal updated. The change is in the Audit Trail.">
      {f.pick('stage', 'Deal Stage', STAGES, { req: true })}
      {f.pick('sub', 'Deal Sub-status', subsFor(d.stage), { req: true })}
      <Field id="du-type" label="Deal Type"><Pick id="du-type" value={r.type} onChange={() => {}} ph="" opts={DEAL_TYPES} locked /></Field>
      {f.pick('unit', 'Operating Unit', UNITS, { req: true })}
      {f.pick('currency', 'Currency', CURRENCIES, { fixed: true })}
      {f.text('value', 'Deal Value (' + d.currency + ')', { money: true, mode: 'numeric' })}
      {d.currency !== r.currency ? <span className="fl-h" role="status">{'Amounts are not converted. Check the value in ' + d.currency + '.'}</span> : null}
      {f.text('prob', 'Win Probability %', { ph: '0 to 100', mode: 'decimal' })}
      {f.text('close', 'Expected Close Date', { type: 'date' })}
      {f.pick('assignee', 'Assignee', ASSIGNEES, { fixed: true })}
      <AttachField id="du-att" files={d.files} onChange={f.set('files')} />
    </UpdatePanel>
  );
  return (
    <>
      <div className="dl-h">
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
          <button aria-label="Back to deals" className="dl-b" onClick={back}><Icon name="left" size={22} /></button>
          <div style={{ minWidth: 0 }}>
            <h1 className="h1">{r.name}</h1>
            <span className="meta">{r.account + ' · ' + r.id}</span>
          </div>
        </div>
        <dl className="dl-s">
          <div><dt>{'Deal stage'}</dt><dd className={STAGE_ST[r.stage]}>{r.stage}</dd></div>
          <div><dt>{'Sub-status'}</dt><dd className={SUB_ST[r.sub]}>{r.sub}</dd></div>
        </dl>
      </div>
      <div className="dt" style={{ padding: '16px 24px 32px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div className="dt-l" style={{ flex: '1 1 270px', minWidth: 0 }}>
          <SideCard title="Account" rows={[
            ['Account', acc.id ? <button type="button" className="lk2" style={{ padding: 0, textAlign: 'right' }} onClick={() => openRec(acc.id, 'accounts')}>{r.account}</button> : r.account], ['Type', acc.type || '—'], ['Status', acc.status || '—'], ['Region', acc.region || '—'], ['Area', acc.area || '—'],
            ['Primary Contact', r.contact || '—'], ['Mobile', con ? con.mobile : '—'], ['Email', (con && con.email) || '—', true]
          ]} />
        </div>
        <div style={{ flex: '999 1 640px', minWidth: 0, boxSizing: 'border-box', background: '#fff', border: '1px solid #E5E7EB', borderRadius: '6px' }}>
          <Tabs tabs={TABS} value={tab} onChange={setTab} label="Deal sections" />
          {tab === 'act' ? <ActivityHistory history={history} /> : null}
          {tab === 'details' ? (
            <div className="dt-b" style={{ padding: '20px', display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <Strip steps={pathOf(r)} label="Deal progress" />
              <div className="dt-m" style={{ flex: '999 1 340px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <InfoCard title="Deal Information" cols={[
                  [
                    ['Deal Type', r.type], ['Operating Unit', r.unit], ['Service Lines', r.lines.join(', ') || '—'], ['Assignee', r.assignee],
                    ['Win Probability', perc(r.prob)], ['Expected Close', fmtD(r.close)], ['Created On', fmtDT(r.created)]
                  ],
                  [
                    ['Currency', r.currency], ['Deal Value', <span className="num">{money(r.currency, r.value)}</span>], ['Contract Value', <span className="num">{money(r.currency, r.contractValue)}</span>],
                    ['Contract Term', r.term ? r.term + ' months' : '—'], ['Contract Start', fmtD(r.start)], ['Contract Expiry', fmtD(r.expiry)],
                    ['Discount', r.discount == null ? '—' : r.discount + '%' + (r.approved ? ' (approved)' : ' (not approved)')]
                  ]
                ]} />
                <Attachments files={r.files || []} />
                <AuditTrail history={history} />
              </div>
              {small ? null : update}
            </div>
          ) : null}
        </div>
      </div>
      {small ? update : null}
    </>
  );
}

export default function DealPage() {
  const { recordId } = useParams(), record = deals.find((x) => x.id === recordId.toUpperCase());
  return record ? <DealDetail key={record.id} deal={record} /> : <NotFoundPage what="Deal" id={recordId} list={listPath('bd', 'deals')} />;
}
