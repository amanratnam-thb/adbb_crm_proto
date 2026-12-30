// Enrollment details: demographics from the create form, the enrollment funnel, and the Update Enrollment panel.
import React from 'react';
import { useParams } from 'react-router-dom';
import UpdatePanel from '../../../components/UpdatePanel.jsx';
import { Field, Pick } from '../../../components/form.jsx';
import { AttachField, SideCard, Tabs, ActivityHistory, Transactions, EmptyTab, Strip, InfoCard, Attachments, AuditTrail } from '../../../components/parts.jsx';
import { Icon } from '../../../components/ui.jsx';
import NotFoundPage from '../../NotFoundPage.jsx';
import BookServices from './BookServices.jsx';
import { DispatchCard, CreateDispatch } from './Dispatch.jsx';
import { useTabs } from '../../../routing/hooks.jsx';
import { recordPath, listPath } from '../../../routing/paths.js';
import { useCrm } from '../../../store/context.js';

const TABS = [['details', 'Enrollment Details'], ['act', 'Activity History', 'activity'], ['tx', 'Transactions', 'transactions'], ['comms', 'Communication History', 'communication']];

// Booked services and their payment. Booking opens the Book Services drawer.
function ServicesCard({ s }) {
  const rows = [['Booking ref', s.ref], ['Booked on', s.bookedOn], ['Banking', s.bank], ['Plan', s.planName], ['Add-ons', s.addons]];
  return (
    <div className="dsp">
      <div className="dsp-h" style={{ justifyContent: 'space-between' }}>{'Services'}{s.has ? <span className={`pill ${s.payCls}`}>{s.payLabel}</span> : null}</div>
      {s.has ? (
        <div style={{ padding: '8px 18px 12px' }}>
          {rows.map(([k, v]) => <div key={k} className="kv"><span>{k}</span><span className="num">{v}</span></div>)}
          <div className="kv" style={{ borderTop: '1px solid #E5E7EB', marginTop: '4px', paddingTop: '10px', fontWeight: 600 }}><span style={{ color: '#111827' }}>{'Total'}</span><span className="num">{s.total}</span></div>
          {s.unpaid ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '8px 0 4px' }}>
              <button type="button" className="btn2" onClick={s.resend}>{'Resend payment link'}</button>
              <button type="button" className="btn2" onClick={s.markPaid}>{'Mark as paid'}</button>
            </div>
          ) : null}
        </div>
      ) : <div className="dsp-e">{'No services booked yet'}</div>}
    </div>
  );
}

export default function EnrollmentPage() {
  const v = useCrm(), { recordId } = useParams(), base = recordPath('cbo', 'enrollments', recordId), [tab, setTab] = useTabs(base, TABS);
  const { small, atts, upl, setUpl } = v, { e, svc, statuses, dsp, path, txs, history, d, set, save, saved, openLead, back, hospitals, assignees } = v.enr;
  if (!v.enrFound) return <NotFoundPage what="Enrollment" id={recordId} list={listPath('cbo', 'enrollments')} />;
  const update = (
    <UpdatePanel key={e.id} base={base} title="Update Enrollment" small={small} basis={300} save={save} saved={saved} note="Enrollment updated. The change is in the Audit Trail.">
      <Field id="e-st" label="Enrollment Status"><Pick id="e-st" value={d.status} onChange={(v) => set('status', v)} ph="Select status" opts={statuses} locked={!e.settled} />{e.settled ? null : <span className="fl-h">{svc.has ? 'Moves to Consent pending once payment is done.' : 'Book services to take the payment.'}</span>}</Field>
      <Field id="e-bt" label="Banking Type"><Pick id="e-bt" value={d.banking} onChange={(v) => set('banking', v)} ph="Select banking type" opts={['Private', 'Public']} /></Field>
      <Field id="e-h" label="Hospital"><Pick id="e-h" value={d.hospital} onChange={(v) => set('hospital', v)} ph="Select hospital" opts={hospitals} /></Field>
      <Field id="e-edd" label="Expected Delivery Date"><input id="e-edd" type="date" className="in" style={{ paddingRight: '16px' }} value={d.edd} onChange={(ev) => set('edd', ev.target.value)} /></Field>
      <Field id="e-as" label="Assignee"><Pick id="e-as" value={d.assignee} onChange={(v) => set('assignee', v)} ph="Select assignee" opts={assignees} /></Field>
      <AttachField id="e-att" files={upl} onChange={setUpl} />
    </UpdatePanel>
  );
  return (
    <>
      <div className="dt-h" style={{ background: '#fff', borderBottom: '1px solid #E5E7EB', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <button aria-label="Back to enrollments" onClick={back} style={{ border: 0, background: 'none', color: '#374151', cursor: 'pointer', display: 'flex', padding: '4px' }}><Icon name="left" size={22} /></button>
          <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 500, color: '#1F2937' }}>{e.name}</h1>
          <span className={`pill ${e.cls}`}>{e.status}</span>
          {e.tags.map((t) => <span key={t.label} className={`tag ${t.cls}`}>{t.label}</span>)}
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn2" onClick={openLead}>{'View Lead'}</button>
          {svc.has ? null : <button className="btn" onClick={svc.book}><Icon name="calendar" size={16} />{'Book Services'}</button>}
          <button className={svc.has ? 'btn' : 'btn2'} onClick={dsp.show} disabled={!e.settled} title={e.settled ? undefined : 'Available once payment is done'}><Icon name="truck" size={16} />{'Create Dispatch'}</button>
        </div>
      </div>
      <div className="dt" style={{ padding: '16px 24px 32px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div className="dt-l" style={{ flex: '1 1 270px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <SideCard title="Demographics" rows={[
            ['Salutation', e.salutation || '—'], ['Full Name', e.name], ['Emirates ID', e.eid || '—', true], ['Date of Birth', e.dobD], ['Gender', e.gender || '—'], ['Nationality', e.nationality || '—'],
            ['Phone', e.phone], ['Email', e.email || '—', true], ['Address', e.address || '—']
          ]} />
          <ServicesCard s={svc} />
          <DispatchCard dispatches={e.dispatches} />
        </div>
        <div style={{ flex: '999 1 640px', minWidth: 0, boxSizing: 'border-box', background: '#fff', border: '1px solid #E5E7EB', borderRadius: '6px' }}>
          <Tabs tabs={TABS} value={tab} onChange={setTab} label="Enrollment sections" />
          {tab === 'act' ? <ActivityHistory history={history} /> : null}
          {tab === 'tx' ? <Transactions txs={txs} name={e.name} /> : null}
          {tab === 'comms' ? <EmptyTab title="No communication history yet" text={'Calls and messages with ' + e.name + ' will show here.'} /> : null}
          {tab === 'details' ? (
          <div className="dt-b" style={{ padding: '20px', display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <Strip steps={path} label="Enrollment progress" />
          <div className="dt-m" style={{ flex: '999 1 440px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <InfoCard title="Enrollment Information" cols={[
              [
                ['Enrollment ID', <span className="num">{e.id}</span>],
                ['Linked Lead', <button className="lk2 num" style={{ padding: 0 }} onClick={openLead}>{e.lid}</button>],
                ['MRN', e.mrnD],
                ['Enrolled On', e.createdD],
                ['Assignee', e.assignee]
              ],
              [
                ['Banking Type', e.banking],
                ['Plan', e.planD],
                ['Payment', <><span className={`pill ${e.payCls}`}>{e.payLabel}</span>{e.amt ? <span style={{ marginLeft: '8px' }}>{e.amtD}</span> : null}</>],
                ['Hospital', e.hospital || '—'],
                ['EDD', <>{e.eddD}{e.soon ? <span className="soon">{e.soonLabel}</span> : null}</>]
              ]
            ]} />
            <Attachments files={atts} />
            <AuditTrail history={history} />
          </div>
          {small ? null : update}
          </div>
          ) : null}
        </div>
      </div>
      {dsp.open ? <CreateDispatch e={e} usedKits={dsp.usedKits} now={dsp.now} onClose={dsp.close} onSave={dsp.save} /> : null}
      {small ? update : null}
      {v.bk.open ? <BookServices /> : null}
    </>
  );
}
