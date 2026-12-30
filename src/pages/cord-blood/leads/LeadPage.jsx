// Lead details page: /cord-blood/leads/:id. The lead ends when the patient agrees to go ahead with the collection.
// Create Enrollment opens at /enrollments/new below the lead.
import React from 'react';
import { useParams } from 'react-router-dom';
import { InfoCard, Attachments, AuditTrail, ActivityHistory, EmptyTab } from '../../../components/parts.jsx';
import { Icon } from '../../../components/ui.jsx';
import NotFoundPage from '../../NotFoundPage.jsx';
import CreateEnrollment from './CreateEnrollment.jsx';
import LeadUpdate from './LeadUpdate.jsx';
import { listPath } from '../../../routing/paths.js';
import { useCrm } from '../../../store/context.js';

export default function LeadPage() {
  const v = useCrm(), { recordId } = useParams();
  if (!v.leadFound) return <NotFoundPage what="Lead" id={recordId} list={listPath('cbo', 'leads')} />;
  return (
    <>
      <div className="dt-h" style={{"background": "#FFFFFF", "borderBottom": "1px solid #E5E7EB", "padding": "16px 24px", "display": "flex", "alignItems": "center", "justifyContent": "space-between", "gap": "16px", "flexWrap": "wrap"}}>
        <div style={{"display": "flex", "alignItems": "center", "gap": "14px", "flexWrap": "wrap"}}>
          <button aria-label="Back to leads" onClick={v.goLeads} style={{"border": "0", "background": "none", "color": "#374151", "cursor": "pointer", "display": "flex", "padding": "4px"}}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6"></path>
            </svg>
          </button>
          <h1 style={{"margin": "0", "fontSize": "20px", "fontWeight": "500", "color": "#1F2937"}}>
            {v.ld.name}
          </h1>
          <span className={`pill ${v.ld.cls}`}>
            {v.ld.status}
          </span>
          <span style={{"fontSize": "13px", "color": "#4B5563"}}>
            {v.ld.subStatusD}
          </span>
        </div>
        <div style={{"display": "flex", "alignItems": "center", "gap": "10px", "flexWrap": "wrap"}}>
          {v.ld.enrHint ? <span style={{"fontSize": "12px", "color": "#6B7280"}}>{"Create Enrollment: " + v.ld.enrHint.charAt(0).toLowerCase() + v.ld.enrHint.slice(1)}</span> : null}
          {v.viewEnr ? <button className="btn" onClick={v.viewEnr}>{"View Enrollment"}</button> : (
              <button className="btn" onClick={v.openEnroll} disabled={!v.ld.enrPending} title={v.ld.enrHint || undefined}><Icon name="userplus" size={16} />{"Create Enrollment"}</button>
          )}
        </div>
      </div>
      <div className="dt" style={{"padding": "16px 24px 32px", "display": "flex", "flexDirection": "column", "gap": "16px"}}>
        <div className="dt-w" style={{"display": "flex", "gap": "16px", "flexWrap": "wrap", "alignItems": "flex-start"}}>
          <div className="dt-l" style={{"flex": "1 1 270px", "minWidth": "0", "display": "flex", "flexDirection": "column", "gap": "16px"}}>
            <div style={{"background": "#EAF8FC", "border": "1px solid #C9EEF7", "borderRadius": "6px"}}>
              <div style={{"padding": "14px 18px", "borderBottom": "1px solid #C9EEF7", "fontSize": "15px", "fontWeight": "600"}}>
                {"Demographics"}
              </div>
              <div style={{"padding": "8px 18px 12px"}}>
                <div className="kv">
                  <span>
                    {"Lead ID"}
                  </span>
                  <span style={{"fontVariantNumeric": "tabular-nums"}}>
                    {v.ld.lid}
                  </span>
                </div>
                <div className="kv">
                  <span>
                    {"Phone"}
                  </span>
                  <span>
                    {v.ld.phone}
                  </span>
                </div>
                <div className="kv">
                  <span>
                    {"Email"}
                  </span>
                  <span style={{"minWidth": "0", "overflow": "hidden", "textOverflow": "ellipsis", "whiteSpace": "nowrap"}} title={v.ld.emailD}>
                    {v.ld.emailD}
                  </span>
                </div>
                <div className="kv">
                  <span>
                    {"Emirates ID"}
                  </span>
                  <span style={{"whiteSpace": "nowrap"}}>
                    {v.ld.eidD}
                  </span>
                </div>
                <div className="kv">
                  <span>
                    {"EDD"}
                  </span>
                  <span>
                    {v.ld.eddS}
                  </span>
                </div>
                <div className="kv">
                  <span>
                    {"Hospital"}
                  </span>
                  <span>
                    {v.ld.hospitalD}
                  </span>
                </div>
                <div className="kv">
                  <span>
                    {"Banking"}
                  </span>
                  <span>
                    {v.ld.bankingD}
                  </span>
                </div>
                <div className="kv">
                  <span>
                    {"Assignee"}
                  </span>
                  <span>
                    {v.ld.assignee}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div style={{"flex": "999 1 640px", "minWidth": "0", "background": "#FFFFFF", "border": "1px solid #E5E7EB", "borderRadius": "6px"}}>
            <div role="tablist" style={{"display": "flex", "padding": "0 20px", "borderBottom": "1px solid #E5E7EB", "overflowX": "auto"}}>
              {(v.dTabs || []).map((tb, $index) => (
                <React.Fragment key={$index}>
                  <button role="tab" className={`tab ${tb.cls}`} aria-selected={tb.on} onClick={tb.pick}>
                    {tb.label}
                  </button>
                </React.Fragment>
              ))}
            </div>
            {v.tabDetails ? (
              <>
                <div className="dt-b" style={{"padding": "20px", "display": "flex", "gap": "20px", "flexWrap": "wrap", "alignItems": "flex-start"}}>
                  <div className="dt-m" style={{"flex": "999 1 440px", "minWidth": "0", "display": "flex", "flexDirection": "column", "gap": "16px"}}>
                    <InfoCard title="Lead Information" cols={[
                      [
                        ['Lead Source', v.ld.source],
                        ['Lead Type', v.ld.leadTypeD],
                        ['Lead Score', v.ld.score],
                        ['Hospital', v.ld.hospitalD],
                        ['EDD', <>{v.ld.eddS}{v.ld.soon ? <span className="soon">{v.ld.soonLabel}</span> : null}</>]
                      ],
                      [
                        ['Lead Status', <span className={`pill ${v.ld.cls}`}>{v.ld.status}</span>],
                        ['Lead Sub-status', v.ld.subStatusD],
                        ['Priority', <span className="pd" style={{"--c": v.ld.prioColor}}>{v.ld.priority}</span>],
                        ['Enrollment', v.viewEnr ? <button className="lk2 num" style={{"padding": "0"}} onClick={v.viewEnr}>{v.ld.enrId}</button> : 'Not created']
                      ]
                    ]} />
                    <Attachments files={v.atts} />
                    <AuditTrail history={v.history} />
                  </div>
                  {v.small ? null : <LeadUpdate key={v.ld.id} />}
                </div>
              </>
            ) : null}
            {v.tabAct ? <ActivityHistory history={v.history} /> : null}
            {v.tabOther ? <EmptyTab title={"No " + v.tabEmpty + " yet"} text={"They will show here once they are added for " + v.ld.name + "."} /> : null}
          </div>
        </div>
      </div>
      {v.small ? <LeadUpdate key={v.ld.id} /> : null}
      {v.ce ? <CreateEnrollment lead={v.ld} hospitals={v.clOpts.hospitals} assignees={v.clOpts.assignees} onClose={v.closeEnroll} onCreate={v.createEnr} /> : null}
    </>
  );
}
