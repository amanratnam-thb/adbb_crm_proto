// Create Deal form.
// Saves the record at the top of its list in bdData.js, then calls onCreate(message, record). preset pre-fills fields.
import React from 'react';
import { useForm, pct, resetOn, conOf, nextId, day, now, accOf, Shell, Sec, Grid, accNames, digitsOnly } from '../../../components/bdFormKit.jsx';
import { Field } from '../../../components/form.jsx';
import { AttachField } from '../../../components/parts.jsx';
import { ME, subsFor, probOf, deals, toUsd, fmtD, TODAY, STAGES, DEAL_TYPES, UNITS, SERVICE_LINES, CURRENCIES, ASSIGNEES } from '../../../data/bdData.js';
import useContactPick from '../contacts/useContactPick.jsx';

export default function BdDealForm({ preset, onClose, onCreate }) {
  const f = useForm('bd', {
    name: '', account: '', contact: '', type: '', stage: '', sub: '', unit: '', currency: 'USD', lines: [], value: '', close: '', term: '', prob: '', start: '', expiry: '', contractValue: '',
    assignee: ME, discount: '', approved: false, files: [], remarks: '', ...preset
  }, (d) => ({
    name: d.name.trim() ? '' : 'Enter the deal name', account: d.account ? '' : 'Select an account', type: d.type ? '' : 'Select a deal type', stage: d.stage ? '' : 'Select a deal stage',
    sub: d.sub ? '' : 'Select a deal sub-status', unit: d.unit ? '' : 'Select an operating unit',
    prob: pct(d.prob), discount: pct(d.discount), expiry: d.start && d.expiry && d.expiry <= d.start ? 'Expiry must be after the start date' : ''
  }), (n, k, v, old) => {
    resetOn('contact')(n, k, v, old);
    if (k === 'stage' && !subsFor(v).includes(n.sub)) n.sub = '';
    // Stage and sub-status suggest a win probability until someone types their own.
    if ((k === 'stage' || k === 'sub') && (old.prob === '' || old.prob === probOf(old.stage, old.sub))) n.prob = probOf(n.stage, n.sub);
    return n;
  });
  const { d } = f, [contact, modal] = useContactPick(f, 'contact', 'Primary contact', false), num = (s) => (s === '' ? null : +s);
  const save = () => {
    const c = conOf(d.contact);
    const r = Object.assign({}, d, {
      id: nextId('B2BD-', deals), name: d.name.trim(), contact: c ? c.name : '', value: num(d.value), contractValue: num(d.contractValue), prob: num(d.prob), discount: num(d.discount), term: num(d.term),
      close: day(d.close), start: day(d.start), expiry: day(d.expiry), created: now(), createdBy: ME, valueUsd: toUsd(d.currency, num(d.value)), files: d.files.map((x) => Object.assign({ on: fmtD(TODAY) }, x))
    });
    deals.unshift(r);
    if (r.stage !== 'Closed') accOf(r.account).openDeals += 1;
    onCreate('Deal ' + r.id + ' created for ' + r.account, r);
  };
  return (
    <Shell f={f} title="Create Deal" onClose={onClose} onSave={save} child={modal}>
      <Sec title="Deal information">
        <Grid two>
          {f.text('name', 'Deal name', { req: true, focus: true })}
          {f.pick('account', 'Account', accNames(), { req: true })}
        </Grid>
        <Grid two>
          {f.pick('stage', 'Deal stage', STAGES, { req: true })}
          {f.pick('sub', 'Deal sub-status', subsFor(d.stage), { req: true })}
        </Grid>
        <Grid>
          {f.pick('type', 'Deal type', DEAL_TYPES, { req: true })}
          {f.pick('unit', 'Operating unit', UNITS, { req: true })}
          {contact}
        </Grid>
        {d.type ? <div className="fl-h" style={{ margin: '8px 0 14px' }}>{'The deal type can’t be changed after the deal is created.'}</div> : null}
        <Grid two>{f.multi('lines', 'Service lines covered', SERVICE_LINES, 'Select service lines covered')}</Grid>
      </Sec>
      <Sec title="Contract and commercials">
        <Grid>
          {f.pick('currency', 'Currency', CURRENCIES, { fixed: true })}
          {f.text('value', 'Deal value (' + d.currency + ')', { money: true, mode: 'numeric' })}
          {f.text('contractValue', 'Contract value (' + d.currency + ')', { money: true, mode: 'numeric' })}
          {f.text('close', 'Expected close date', { type: 'date' })}
          <Field id="bd-term" label="Term (months)"><input id="bd-term" className="in" style={{ paddingRight: '12px' }} inputMode="numeric" placeholder="Term (months)" value={d.term} onChange={(e) => f.set('term')(digitsOnly(e.target.value).slice(0, 3))} /></Field>
          {f.text('prob', 'Win probability %', { ph: '0 to 100', mode: 'decimal' })}
          {f.text('start', 'Contract start date', { type: 'date' })}
          {f.text('expiry', 'Contract expiry date', { type: 'date' })}
          {f.pick('assignee', 'Assignee', ASSIGNEES, { fixed: true })}
          {f.text('discount', 'Discount %', { mode: 'decimal' })}
          {f.toggle('approved', 'Discount approved?')}
          <AttachField id="bd-att" files={d.files} onChange={f.set('files')} />
        </Grid>
        {f.area('remarks', 'Remarks')}
      </Sec>
    </Shell>
  );
}

