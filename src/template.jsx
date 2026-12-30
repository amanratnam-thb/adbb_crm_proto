// Originally generated from design/Main.dc.html by tools/dc2jsx.py; now edited by hand. Do not run `npm run regen`.
import React from 'react';
import { Select, FilterButton, WorkspaceSwitcher, Icon, Pager, ProfileMenu } from './ui.jsx';
import BDWorkspace, { BD_NAV, BD_LABEL, CB_TASKS, CB_CONTACTS } from './bd.jsx';
import CreateLead from './CreateLead.jsx';
import { CallList, CallDetail } from './CallLogs.jsx';
import BulkUpload from './BulkUpload.jsx';
import CreateEnrollment from './CreateEnrollment.jsx';
import EnrollmentDetail from './EnrollmentDetail.jsx';
import { Strip, InfoCard, Attachments, AttachField, AuditTrail, Transactions, ActivityHistory, EmptyTab } from './parts.jsx';

export default function template(v) {
  return (
    <div className="app">
      <aside className={`side ${v.navC ? 'c' : ''}`}>
        <div className="logo">
          {v.navC
            ? <img src="/adbb-mark.png" alt="Abu Dhabi Biobank" style={{ height: '34px' }} />
            : <img src="/adbb-logo.png" alt="Abu Dhabi Biobank" style={{ height: '40px' }} />}
        </div>
        <WorkspaceSwitcher workspaces={v.workspaces} value={v.ws} onChange={v.setWs} collapsed={v.navC} />
        <nav style={{"display": "flex", "flexDirection": "column", "gap": "2px"}} aria-label="Main">
          {v.isCbo ? (
            <>
              {v.cboNav.map((n) => (
                <button key={n.id} className={`nav ${n.on ? 'act' : ''}`} aria-current={n.on ? 'page' : undefined} onClick={n.go} title={v.navC ? n.label : undefined}>
                  <Icon name={n.icon} size={18} />
                  <span className="nl">{n.label}</span>
                </button>
              ))}
            </>
          ) : v.isBd ? (
            <>
              {BD_NAV.map((n) => (
                <button key={n.id} className={`nav ${v.bdMod === n.id ? 'act' : ''}`} onClick={() => v.setBdMod(n.id)} title={v.navC ? n.label : undefined}>
                  <Icon name={n.icon} size={18} />
                  <span className="nl">{n.label}</span>
                </button>
              ))}
            </>
          ) : (
            <button className="nav act" title={v.navC ? 'Home' : undefined}>
              <Icon name="grid" size={18} />
              <span className="nl">{"Home"}</span>
            </button>
          )}
        </nav>
        <div className="pw">
          {v.navC
            ? <img src="/thb-mark.png" alt="Powered by THB" title="Powered by THB" style={{ height: '24px' }} />
            : <><span>{"Powered by"}</span><img src="/thb-logo-trim.png" alt="THB" style={{ height: '20px' }} /></>}
        </div>
      </aside>
      <main style={{"flex": "1 1 auto", "minWidth": "0", "display": "flex", "flexDirection": "column"}}>
        <header style={{"background": "#FFFFFF", "borderBottom": "1px solid #E5E7EB", "minHeight": "52px", "padding": "0 20px", "display": "flex", "alignItems": "center", "justifyContent": "space-between", "gap": "16px", "flexWrap": "wrap"}}>
          <div style={{"display": "flex", "alignItems": "center", "gap": "10px", "fontSize": "13px", "flexWrap": "wrap"}}>
            <button className="ib" aria-label={v.navC ? 'Expand sidebar' : 'Collapse sidebar'} title={v.navC ? 'Expand sidebar' : 'Collapse sidebar'} onClick={v.toggleNav}>
              <Icon name="panel" size={16} />
            </button>
            {v.isDetail ? (
              <>
                <button aria-label="Back to leads" onClick={v.goLeads} style={{"border": "0", "background": "none", "color": "#111827", "cursor": "pointer", "display": "flex", "padding": "4px"}}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M19 12H5M12 19l-7-7 7-7"></path>
                  </svg>
                </button>
              </>
            ) : null}
            <span style={{"color": "#4B5563"}}>
              {v.wsName}
            </span>
            {v.isCbo ? (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" aria-hidden="true">
                  <path d="m9 18 6-6-6-6"></path>
                </svg>
                <span style={{"fontWeight": "500", "color": "#111827"}}>
                  {v.crumb}
                </span>
              </>
            ) : null}
            {v.isBd ? (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" aria-hidden="true">
                  <path d="m9 18 6-6-6-6"></path>
                </svg>
                <span style={{"fontWeight": "500", "color": "#111827"}}>{BD_LABEL[v.bdMod]}</span>
                {v.bdRec ? <><Icon name="right" size={14} color="#9CA3AF" /><span style={{"fontWeight": "500", "color": "#111827", "fontVariantNumeric": "tabular-nums"}}>{v.bdMod === "contacts" ? "Contact #" : "Deal #"}{v.bdRec}</span></> : null}
              </>
            ) : null}
            {v.isCall ? (
              <>
                <Icon name="right" size={14} color="#9CA3AF" />
                <span style={{"color": "#111827", "fontWeight": "500", "fontVariantNumeric": "tabular-nums"}}>{"Call Log #"}{v.callId}</span>
              </>
            ) : null}
            {v.isEnrDetail ? (
              <>
                <Icon name="right" size={14} color="#9CA3AF" />
                <span style={{"color": "#111827", "fontWeight": "500", "fontVariantNumeric": "tabular-nums"}}>{"Enrollment #"}{v.enr.e.id}</span>
              </>
            ) : null}
            {v.isDetail ? (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" aria-hidden="true">
                  <path d="m9 18 6-6-6-6"></path>
                </svg>
                <span style={{"color": "#111827", "fontWeight": "500", "fontVariantNumeric": "tabular-nums"}}>
                  {"Lead #"}{v.ld.lid}
                </span>
              </>
            ) : null}
          </div>
          <div style={{"display": "flex", "alignItems": "center", "gap": "16px", "fontSize": "13px"}}>
            {v.isBd ? (
              <div style={{"display": "flex", "gap": "8px"}}>
                <button className="hb" title="New Lead" onClick={() => v.newBd('leads')}><Icon name="plus" size={13} /><span>{"New Lead"}</span></button>
                <button className="hb" title="New Deal" onClick={() => v.newBd('deals')}><Icon name="plus" size={13} /><span>{"New Deal"}</span></button>
                <button className="hb" title="New Activity" onClick={() => v.newBd('visits')}><Icon name="plus" size={13} /><span>{"New Activity"}</span></button>
              </div>
            ) : null}
            <button aria-label="Help" style={{"border": "0", "background": "transparent", "color": "#6B7280", "cursor": "pointer", "display": "flex"}}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"></path>
                <path d="M12 17h.01"></path>
              </svg>
            </button>
            <span style={{"display": "flex", "alignItems": "center", "gap": "6px", "color": "#111827"}}>
              <span style={{"width": "8px", "height": "8px", "borderRadius": "50%", "background": "#16A34A"}}></span>
              {"Online"}
            </span>
            <ProfileMenu user={v.user} onPick={(l) => v.notify(l + " isn't designed yet")} />
          </div>
        </header>
        {v.isBd ? <BDWorkspace module={v.bdMod} create={v.bdNew} recId={v.bdRec} openRec={v.openRec} /> : null}
        {/* The list stays mounted behind a call, so its filters and page are kept. */}
        {v.isCalls || v.isCall ? (
          <div style={{"display": v.isCalls ? "contents" : "none"}}>
            <CallList onOpen={v.openCall} onCreateLead={v.openCreateFor} notify={v.notify} />
          </div>
        ) : null}
        {v.isCall ? <CallDetail key={v.callId} id={v.callId} back={v.goCalls} notify={v.notify} leadById={v.clOpts.leadById} onOpenLead={v.openLead} onCreateLead={v.openCreateFor} /> : null}
        {v.isBulk ? <BulkUpload addLead={v.addLead} /> : null}
        {v.isTasks ? <BDWorkspace module={CB_TASKS} /> : null}
        {v.isContacts ? <BDWorkspace module={CB_CONTACTS} onCreateLead={v.openCreateFor} /> : null}
        {!v.isCbo && !v.isBd ? (
          <div className="empty" style={{"margin": "24px"}}>
            <span style={{"fontSize": "15px", "fontWeight": "600", "color": "#111827"}}>{v.wsName}</span>
            <span style={{"fontSize": "13px", "color": "#4B5563"}}>{"This workspace hasn't been designed yet. Switch back to Cord Blood Operations to see Leads and Enrollments."}</span>
            <button className="btn2" style={{"marginTop": "8px"}} onClick={() => v.setWs('cbo')}>{"Go to Cord Blood Operations"}</button>
          </div>
        ) : null}
        {v.isLeads ? (
          <>
            <div className="ph-bar">
              <div className="ph-row">
                <h1 className="h1">{"Leads"}</h1>
                <button className="btn" onClick={v.openCreate}>
                  
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 5v14M5 12h14"></path>
                  </svg>
                  {"Create Lead"}
                </button>
              </div>
              <div className="att">
                <span className="lab">{"Needs attention"}</span>
                {(v.lChips || []).map((s, $index) => (
                  <button key={$index} className={`chip ${s.cls}`} aria-pressed={s.on} onClick={s.pick}>
                    <Icon name={s.icon} size={14} />
                    {s.label}
                    <span className="n">{s.count}</span>
                  </button>
                ))}
                {v.anyFilter ? (
                  <button className="lk2" onClick={v.clearAll}>{"Clear all"}</button>
                ) : null}
              </div>
              <div role="tablist" aria-label="Lead status" className="tabs">
                {(v.statusChips || []).map((s, $index) => (
                  <button key={$index} role="tab" className={`tab ${s.cls}`} aria-selected={s.on} onClick={s.pick}>
                    {s.label}
                    <span className="n">{s.count}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="pg">
              {v.subOpen ? (
                <div className="tbar">
                  <span className="lab">{"Sub-status"}</span>
                  {(v.subChips || []).map((s, $index) => (
                    <button key={$index} className={`chip ${s.cls}`} aria-pressed={s.on} onClick={s.pick}>
                      {s.label}
                      <span className="n">{s.count}</span>
                    </button>
                  ))}
                </div>
              ) : null}
              <div className="tbar">
                <label className="srch">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="7"></circle>
                    <path d="m20 20-3.5-3.5"></path>
                  </svg>
                  <input type="search" aria-label="Search leads" placeholder="Search by name, phone, hospital" />
                </label>
                <FilterButton fields={v.leadFilterFields} applied={v.lf} onApply={v.setLf} />
                <button type="button" className="tb" onClick={v.leadReport}><Icon name="download" size={14} />{"Download report"}</button>
                <Pager pager={v.lPager} />
              </div>
              <div className="tw">
                <table className="t sk">
                  <thead>
                    <tr>
                      <th scope="col">{"Lead"}</th>
                      <th scope="col">{"Lead score"}</th>
                      <th scope="col">{"Banking type"}</th>
                      <th scope="col">{"Lead type"}</th>
                      <th scope="col">{"Hospital"}</th>
                      <th scope="col">{"EDD"}</th>
                      <th scope="col">{"Assigned to"}</th>
                      <th scope="col">{"Source"}</th>
                      <th scope="col">{"Priority"}</th>
                      <th scope="col">{"Created at"}</th>
                      <th scope="col">{"Sub-status"}</th>
                      <th scope="col">{"Status"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(v.rows || []).map((r, $index) => (
                      <tr key={$index}>
                        <td>
                          <button className="lid" onClick={r.open} aria-label={`Open lead ${r.lid}`}>{r.lid}</button>
                          <button className="lnk" onClick={r.open}>{r.name}</button>
                          <span className="meta">{r.phone}</span>
                          {r.hasTags ? (
                            <span className="tags">
                              {(r.tags || []).map((tg, i) => <span key={i} className={`tag ${tg.cls}`}>{tg.label}</span>)}
                            </span>
                          ) : null}
                        </td>
                        <td><span className={`sc ${r.scoreCls}`}>{r.score}</span></td>
                        <td>{r.bankingD}</td>
                        <td>{r.leadTypeD}</td>
                        <td>{r.hospitalD}</td>
                        <td>
                          {r.eddD}
                          {r.soon ? <span className="soon">{r.soonLabel}</span> : null}
                        </td>
                        <td>
                          <div style={{"display": "flex", "alignItems": "center", "gap": "8px"}}>
                            <span className="av">{r.ini}</span>
                            {r.assignee}
                          </div>
                        </td>
                        <td>{r.source}</td>
                        <td><span className="pd" style={{"--c": r.prioColor}}>{r.priority}</span></td>
                        <td style={{"color": "#4B5563"}}>{r.created}</td>
                        <td>{r.subStatus}</td>
                        <td><span className={`pill ${r.cls}`}>{r.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {v.isEmpty ? (
                  <div className="empty">
                    <span style={{"fontSize": "15px", "fontWeight": "600", "color": "#111827"}}>{"No records found"}</span>
                    <span style={{"fontSize": "13px", "color": "#4B5563"}}>{"Try adjusting your filters or search criteria."}</span>
                    <button className="btn2" style={{"marginTop": "8px"}} onClick={v.clearAll}>{"Clear filters"}</button>
                  </div>
                ) : null}
              </div>
            </div>
          </>
        ) : null}
        {v.isDetail ? (
          <>
            <div style={{"background": "#FFFFFF", "borderBottom": "1px solid #E5E7EB", "padding": "16px 24px", "display": "flex", "alignItems": "center", "justifyContent": "space-between", "gap": "16px", "flexWrap": "wrap"}}>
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
                  <>
                    <button className="btn2" onClick={v.openBook} disabled={v.ld.noBook} title={v.ld.bookHint} style={{"opacity": v.ld.bookOpacity}}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="8" cy="21" r="1"></circle>
                        <circle cx="19" cy="21" r="1"></circle>
                        <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path>
                      </svg>
                      {"Book Services"}
                    </button>
                    <button className="btn" onClick={v.openEnroll} disabled={!v.ld.enrPending} title={v.ld.enrHint || undefined}><Icon name="userplus" size={16} />{"Create Enrollment"}</button>
                  </>
                )}
              </div>
            </div>
            <div style={{"padding": "16px 24px 32px", "display": "flex", "flexDirection": "column", "gap": "16px"}}>
              <div style={{"display": "flex", "gap": "16px", "flexWrap": "wrap", "alignItems": "flex-start"}}>
                <div style={{"flex": "1 1 270px", "minWidth": "0", "display": "flex", "flexDirection": "column", "gap": "16px"}}>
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
                  {v.svc.has ? (
                    <>
                      <div style={{"background": "#FFFFFF", "border": "1px solid #E5E7EB", "borderRadius": "6px"}}>
                        <div style={{"padding": "14px 18px", "borderBottom": "1px solid #E5E7EB", "display": "flex", "justifyContent": "space-between", "alignItems": "center", "gap": "8px"}}>
                          <span style={{"fontSize": "15px", "fontWeight": "600"}}>
                            {"Services"}
                          </span>
                          <span className={`pill ${v.svc.payCls}`}>
                            {v.svc.payLabel}
                          </span>
                        </div>
                        <div style={{"padding": "8px 18px 12px"}}>
                          <div className="kv">
                            <span>
                              {"Booking ref"}
                            </span>
                            <span style={{"fontVariantNumeric": "tabular-nums"}}>
                              {v.svc.ref}
                            </span>
                          </div>
                          <div className="kv">
                            <span>
                              {"Booked on"}
                            </span>
                            <span>
                              {v.svc.bookedOn}
                            </span>
                          </div>
                          <div className="kv">
                            <span>
                              {"Banking"}
                            </span>
                            <span>
                              {v.svc.bank}
                            </span>
                          </div>
                          <div className="kv">
                            <span>
                              {"Plan"}
                            </span>
                            <span>
                              {v.svc.planName}
                            </span>
                          </div>
                          <div className="kv">
                            <span>
                              {"Add-ons"}
                            </span>
                            <span>
                              {v.svc.addons}
                            </span>
                          </div>
                          <div className="kv" style={{"borderTop": "1px solid #E5E7EB", "marginTop": "4px", "paddingTop": "10px"}}>
                            <span style={{"color": "#111827", "fontWeight": "600"}}>
                              {"Total"}
                            </span>
                            <span style={{"fontWeight": "600", "fontVariantNumeric": "tabular-nums"}}>
                              {v.svc.total}
                            </span>
                          </div>
                        </div>
                        {v.svc.canResend ? (
                          <>
                            <div style={{"padding": "0 18px 16px"}}>
                              <button className="btn2" style={{"width": "100%", "height": "38px", "fontSize": "13px"}}>
                                {"Resend payment link"}
                              </button>
                              <button className="btn2" style={{"width": "100%", "height": "38px", "marginTop": "8px"}} onClick={v.markPaid}>{"Mark as paid"}</button>
                            </div>
                          </>
                        ) : null}
                      </div>
                    </>
                  ) : null}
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
                      <div style={{"padding": "20px", "display": "flex", "gap": "20px", "flexWrap": "wrap", "alignItems": "flex-start"}}>
                        <Strip steps={v.path} note={v.journeyNote} label="Lead journey" />
                        <div style={{"flex": "999 1 440px", "minWidth": "0", "display": "flex", "flexDirection": "column", "gap": "16px"}}>
                          <InfoCard title="Lead Information" cols={[
                            [
                              ['Lead Source', v.ld.source],
                              ['Lead Type', v.ld.leadTypeD],
                              ['Lead Score', v.ld.score],
                              ['Hospital', v.ld.hospitalD],
                              ['EDD', <>{v.ld.eddS}{v.ld.soon ? <span className="soon">{v.ld.soonLabel}</span> : null}</>],
                              ['Services', v.ld.planD]
                            ],
                            [
                              ['Lead Status', <span className={`pill ${v.ld.cls}`}>{v.ld.status}</span>],
                              ['Lead Sub-status', v.ld.subStatusD],
                              ['Priority', <span className="pd" style={{"--c": v.ld.prioColor}}>{v.ld.priority}</span>],
                              ['Payment Status', <span className={`pill ${v.ld.payCls}`}>{v.ld.payD}</span>],
                              ['Enrollment', v.viewEnr ? <button className="lk2 num" style={{"padding": "0"}} onClick={v.viewEnr}>{v.ld.enrId}</button> : 'Not created']
                            ]
                          ]} />
                          <Attachments files={v.atts} />
                          <AuditTrail history={v.history} />
                        </div>
                        <div style={{"flex": "1 1 300px", "minWidth": "0", "border": "1px solid #E5E7EB", "borderRadius": "8px", "overflow": "hidden"}}>
                          <div style={{"padding": "18px 22px", "background": "#EAF8FC", "fontSize": "15px", "fontWeight": "600"}}>
                            {"Update Lead"}
                          </div>
                          <div style={{"padding": "22px", "display": "flex", "flexDirection": "column", "gap": "18px"}}>
                            <div className="fl">
                              <label htmlFor="u-bt">
                                {"Banking Type"}
                              </label>
                              <div className="sw">
                                <Select id="u-bt" className="in" value={v.d.banking} onChange={v.h.banking}>
                                  <option value="">
                                    {"Select banking type"}
                                  </option>
                                  <option>
                                    {"Private"}
                                  </option>
                                  <option>
                                    {"Public"}
                                  </option>
                                </Select>
                                <button className="x" aria-label="Clear banking type" onClick={v.c.banking}>
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                    <path d="M18 6 6 18M6 6l12 12"></path>
                                  </svg>
                                </button>
                                <svg className="cv" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                  <path d="m7 15 5 5 5-5"></path>
                                  <path d="m7 9 5-5 5 5"></path>
                                </svg>
                              </div>
                            </div>
                            <div className="fl">
                              <label htmlFor="u-h">
                                {"Hospital"}
                              </label>
                              <div className="sw">
                                <Select id="u-h" className="in" style={{"paddingRight": "40px"}} value={v.d.hospital} onChange={v.h.hospital}>
                                  <option value="">
                                    {"Select hospital"}
                                  </option>
                                  <option>
                                    {"Danat Al Emarat Hospital"}
                                  </option>
                                  <option>
                                    {"Corniche Hospital"}
                                  </option>
                                  <option>
                                    {"Kanad Hospital"}
                                  </option>
                                  <option>
                                    {"NMC Royal Hospital \u2013 Abu Dhabi"}
                                  </option>
                                  <option>
                                    {"NMC Royal Hospital \u2013 Khalifa City"}
                                  </option>
                                  <option>
                                    {"NMC Royal Hospital \u2013 MBZ City"}
                                  </option>
                                  <option>
                                    {"NMC Specialty Hospital \u2013 Abu Dhabi"}
                                  </option>
                                  <option>
                                    {"NMC Specialty Hospital \u2013 Al Ain"}
                                  </option>
                                </Select>
                                <svg className="cv" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                  <path d="m7 15 5 5 5-5"></path>
                                  <path d="m7 9 5-5 5 5"></path>
                                </svg>
                              </div>
                            </div>
                            <div className="fl">
                              <label htmlFor="u-edd">
                                {"Expected Delivery Date"}
                              </label>
                              <input id="u-edd" type="date" className="in" style={{"paddingRight": "16px"}} value={v.d.edd} onChange={v.h.edd} />
                            </div>
                            <div className="fl">
                              <label htmlFor="u-st">
                                {"Lead Status"}
                              </label>
                              <div className="sw">
                                <Select id="u-st" className="in" value={v.d.status} onChange={v.h.status}>
                                  <option>
                                    {"New"}
                                  </option>
                                  <option>
                                    {"Follow-up"}
                                  </option>
                                  <option>
                                    {"Converted"}
                                  </option>
                                  <option>
                                    {"Denied"}
                                  </option>
                                  <option>
                                    {"Invalid"}
                                  </option>
                                </Select>
                                <svg className="cv" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                  <path d="m7 15 5 5 5-5"></path>
                                  <path d="m7 9 5-5 5 5"></path>
                                </svg>
                              </div>
                            </div>
                            <div className="fl">
                              <label htmlFor="u-ss">
                                {"Lead Sub-status"}
                              </label>
                              <div className="sw">
                                <Select id="u-ss" className="in" style={{"paddingRight": "40px"}} value={v.d.subStatus} onChange={v.h.subStatus}>
                                  <option value="">
                                    {"Select sub-status"}
                                  </option>
                                  {(v.subOpts || []).map((o, $index) => (
                                    <React.Fragment key={$index}>
                                      <option value={o.v}>
                                        {o.v}
                                      </option>
                                    </React.Fragment>
                                  ))}
                                </Select>
                                <svg className="cv" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                  <path d="m7 15 5 5 5-5"></path>
                                  <path d="m7 9 5-5 5 5"></path>
                                </svg>
                              </div>
                            </div>
                            <div className="fl">
                              <label htmlFor="u-pr">
                                {"Priority"}
                              </label>
                              <div className="sw">
                                <Select id="u-pr" className="in" value={v.d.priority} onChange={v.h.priority}>
                                  <option value="">
                                    {"Select priority"}
                                  </option>
                                  <option>
                                    {"High"}
                                  </option>
                                  <option>
                                    {"Medium"}
                                  </option>
                                  <option>
                                    {"Low"}
                                  </option>
                                </Select>
                                <button className="x" aria-label="Clear priority" onClick={v.c.priority}>
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                    <path d="M18 6 6 18M6 6l12 12"></path>
                                  </svg>
                                </button>
                                <svg className="cv" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                  <path d="m7 15 5 5 5-5"></path>
                                  <path d="m7 9 5-5 5 5"></path>
                                </svg>
                              </div>
                            </div>
                            <div className="fl">
                              <label htmlFor="u-as">
                                {"Assignee"}
                              </label>
                              <div className="sw">
                                <Select id="u-as" className="in" style={{"paddingRight": "40px"}} value={v.d.assignee} onChange={v.h.assignee}>
                                  {v.clOpts.assignees.map((o) => <option key={o}>{o}</option>)}
                                </Select>
                                <svg className="cv" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                  <path d="m7 15 5 5 5-5"></path>
                                  <path d="m7 9 5-5 5 5"></path>
                                </svg>
                              </div>
                            </div>
                            <AttachField id="u-att" files={v.upl} onChange={v.setUpl} />
                          </div>
                          <div style={{"padding": "20px 22px 24px", "borderTop": "1px solid #E5E7EB", "display": "flex", "flexDirection": "column", "gap": "10px"}}>
                            <button onClick={v.saveLead} style={{"height": "48px", "border": "0", "borderRadius": "6px", "background": "#1AB4D8", "color": "#FFFFFF", "fontSize": "15px", "fontWeight": "500", "cursor": "pointer"}}>
                              {"Update Lead"}
                            </button>
                            {v.saved ? (
                              <>
                                <span style={{"fontSize": "12px", "color": "#047857", "textAlign": "center"}} role="status">
                                  {"Lead updated. The change is in Activity History."}
                                </span>
                              </>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </>
                  ) : null}
                  {v.tabTx ? <Transactions txs={v.txs} name={v.ld.name} /> : null}
                  {v.tabAct ? <ActivityHistory history={v.history} /> : null}
                  {v.tabOther ? <EmptyTab title={"No " + v.tabEmpty + " yet"} text={"They will show here once they are added for " + v.ld.name + "."} /> : null}
                </div>
              </div>
            </div>
          </>
        ) : null}
        {v.isEnr ? (
          <>
            <div className="ph-bar">
              <div className="ph-row">
                <h1 className="h1">{"Enrollments"}</h1>
              </div>
              <div className="att">
                <span className="lab">{"Needs attention"}</span>
                {(v.eChips || []).map((s, $index) => (
                  <button key={$index} className={`chip ${s.cls}`} aria-pressed={s.on} onClick={s.pick}>
                    <Icon name={s.icon} size={14} />
                    {s.label}
                    <span className="n">{s.count}</span>
                  </button>
                ))}
                {v.eAny ? (
                  <button className="lk2" onClick={v.eClear}>{"Clear all"}</button>
                ) : null}
              </div>
              <div role="tablist" aria-label="Enrollment views" className="tabs">
                {(v.eTabs || []).map((tb, $index) => (
                  <button key={$index} role="tab" className={`tab ${tb.cls}`} aria-selected={tb.on} onClick={tb.pick}>
                    {tb.label}
                    <span className="n">{tb.count}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="pg">
              <div className="tbar">
                <label className="srch">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="7"></circle>
                    <path d="m20 20-3.5-3.5"></path>
                  </svg>
                  <input type="search" aria-label="Search enrollments" placeholder="Search by name, MRN, enrollment ID" />
                </label>
                <FilterButton fields={v.enrFilterFields} applied={v.ef} onApply={v.setEf} />
                <button type="button" className="tb" onClick={v.enrReport}><Icon name="download" size={14} />{"Download report"}</button>
                <Pager pager={v.ePager} />
              </div>
              <div className="tw">
                <table className="t sk">
                  <thead>
                    <tr>
                      <th scope="col">{"Patient"}</th>
                      <th scope="col">{"Linked lead"}</th>
                      <th scope="col">{"EDD"}</th>
                      <th scope="col">{"Hospital"}</th>
                      <th scope="col">{"Banking type"}</th>
                      <th scope="col">{"Plan"}</th>
                      <th scope="col">{"Lead type"}</th>
                      <th scope="col">{"Assigned to"}</th>
                      <th scope="col">{"Enrolled on"}</th>
                      <th scope="col">{"Payment"}</th>
                      <th scope="col">{"Enrollment status"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(v.eRows || []).map((r, $index) => (
                      <tr key={$index}>
                        <td>
                          <button className="lid" onClick={r.open} aria-label={`Open enrollment ${r.id}`}>{r.id}</button>
                          <button className="lnk" onClick={r.open}>{r.name}</button>
                          <span className="meta">{r.mrnD}</span>
                          {r.tags.length ? (
                            <span className="tags">
                              {r.tags.map((tg, i) => <span key={i} className={`tag ${tg.cls}`}>{tg.label}</span>)}
                            </span>
                          ) : null}
                        </td>
                        <td><button className="lk2 num" style={{"padding": "0"}} onClick={r.openLead} aria-label={`Open lead ${r.lid}`}>{r.lid}</button></td>
                        <td>
                          {r.eddD}
                          {r.soon ? <span className="soon">{r.soonLabel}</span> : null}
                        </td>
                        <td>{r.hospital}</td>
                        <td>{r.banking}</td>
                        <td>{r.planD}</td>
                        <td>{"Cord Blood"}</td>
                        <td>
                          <div style={{"display": "flex", "alignItems": "center", "gap": "8px"}}>
                            <span className="av">{r.ini}</span>
                            {r.assignee}
                          </div>
                        </td>
                        <td style={{"color": "#4B5563"}}>{r.createdD}</td>
                        <td><span className={`pill ${r.payCls}`}>{r.payLabel}</span></td>
                        <td><span className={`pill ${r.cls}`}>{r.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {v.eEmpty ? (
                  <div className="empty">
                    <span style={{"fontSize": "15px", "fontWeight": "600", "color": "#111827"}}>{"No records found"}</span>
                    <span style={{"fontSize": "13px", "color": "#4B5563"}}>{"Try adjusting your filters or search criteria."}</span>
                    <button className="btn2" style={{"marginTop": "8px"}} onClick={v.eClear}>{"Clear filters"}</button>
                  </div>
                ) : null}
              </div>
            </div>
          </>
        ) : null}
        {v.isEnrDetail ? <EnrollmentDetail key={v.enr.e.id} {...v.enr} atts={v.atts} upl={v.upl} setUpl={v.setUpl} /> : null}
        {v.ce ? <CreateEnrollment lead={v.ld} hospitals={v.clOpts.hospitals} assignees={v.clOpts.assignees} onClose={v.closeEnroll} onCreate={v.createEnr} /> : null}
        {v.bk.open ? (
          <>
            <div className="ov dr" onMouseDown={(e) => { if (e.target === e.currentTarget) v.bk.close(); }}>
              <div className="md dr" role="dialog" aria-modal="true" aria-labelledby="bk-title">
                <div style={{"padding": "18px 24px", "borderBottom": "1px solid #E5E7EB", "display": "flex", "justifyContent": "space-between", "alignItems": "flex-start", "gap": "16px"}}>
                  <div>
                    <h2 id="bk-title" style={{"margin": "0", "fontSize": "20px", "fontWeight": "600", "color": "#111827"}}>
                      {"Book Services"}
                    </h2>
                    <div style={{"marginTop": "4px", "fontSize": "13px", "color": "#4B5563"}}>
                      {v.ld.name}{" \u00b7 Lead #"}{v.ld.lid}
                    </div>
                  </div>
                  <button aria-label="Close" onClick={v.bk.close} style={{"width": "36px", "height": "36px", "border": "0", "borderRadius": "6px", "background": "none", "color": "#4B5563", "cursor": "pointer", "display": "flex", "alignItems": "center", "justifyContent": "center"}}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <path d="M18 6 6 18M6 6l12 12"></path>
                    </svg>
                  </button>
                </div>
                {v.bk.showSteps ? (
                  <>
                    <div style={{"padding": "14px 24px", "borderBottom": "1px solid #E5E7EB", "display": "flex", "alignItems": "center", "gap": "12px", "flexWrap": "wrap"}}>
                      {(v.bk.steps || []).map((sp, $index) => (
                        <React.Fragment key={$index}>
                          <span className={`st ${sp.cls}`}>
                            <b>
                              {sp.n}
                            </b>
                            {sp.label}
                          </span>
                          {sp.more ? (
                            <>
                              <span style={{"width": "32px", "height": "1px", "background": "#D1D5DB"}}></span>
                            </>
                          ) : null}
                        </React.Fragment>
                      ))}
                    </div>
                  </>
                ) : null}
                <div className="dr-bd" style={{"padding": "22px 24px", "display": "flex", "flexDirection": "column", "gap": "14px"}}>
                  {v.bk.sBank ? (
                    <>
                      <span style={{"fontSize": "13px", "fontWeight": "600"}}>
                        {"Banking type"}
                      </span>
                      <div role="radiogroup" aria-label="Banking type" style={{"display": "grid", "gridTemplateColumns": "repeat(2, minmax(0, 1fr))", "gap": "12px"}}>
                        <label className={v.bk.privCls} style={{"alignItems": "center"}}>
                          <input type="radio" name="bk-bank" checked={v.bk.isPriv} onChange={v.bk.pickPriv} style={{"margin": "0"}} />
                          <span style={{"flex": "1", "fontSize": "13px", "fontWeight": "600"}}>
                            {"Private banking"}
                          </span>
                          {v.bk.leadPriv ? (
                            <>
                              <span className="pill p-new">
                                {"From lead"}
                              </span>
                            </>
                          ) : null}
                        </label>
                        <label className={v.bk.pubCls} style={{"alignItems": "center"}}>
                          <input type="radio" name="bk-bank" checked={v.bk.isPub} onChange={v.bk.pickPub} style={{"margin": "0"}} />
                          <span style={{"flex": "1", "fontSize": "13px", "fontWeight": "600"}}>
                            {"Public banking"}
                          </span>
                          {v.bk.leadPub ? (
                            <>
                              <span className="pill p-new">
                                {"From lead"}
                              </span>
                            </>
                          ) : null}
                        </label>
                      </div>
                      {v.bk.isPriv ? (
                        <>
                          <span style={{"fontSize": "13px", "fontWeight": "600", "marginTop": "8px"}}>
                            {"Plan"}
                          </span>
                          <div role="radiogroup" aria-label="Plan" style={{"display": "grid", "gridTemplateColumns": "repeat(3, minmax(0, 1fr))", "gap": "12px"}}>
                            {(v.bk.plans || []).map((pl, $index) => (
                              <React.Fragment key={$index}>
                                <label className={pl.cls} style={{"alignItems": "center"}}>
                                  <input type="radio" name="bk-plan" checked={pl.on} onChange={pl.pick} style={{"margin": "0"}} />
                                  <span style={{"flex": "1", "display": "flex", "flexDirection": "column", "gap": "2px"}}>
                                    <span style={{"fontSize": "13px", "fontWeight": "600"}}>
                                      {pl.name}
                                    </span>
                                    <span style={{"fontSize": "12px", "color": "#4B5563", "fontVariantNumeric": "tabular-nums"}}>
                                      {pl.priceD}
                                    </span>
                                  </span>
                                </label>
                              </React.Fragment>
                            ))}
                          </div>
                        </>
                      ) : null}
                    </>
                  ) : null}
                  {v.bk.sAdd ? (
                    <>
                      <span style={{"fontSize": "13px", "fontWeight": "600"}}>
                        {"Add-ons"}
                      </span>
                      <div style={{"display": "grid", "gridTemplateColumns": "repeat(2, minmax(0, 1fr))", "gap": "12px"}}>
                        {(v.bk.addons || []).map((ao, $index) => (
                          <React.Fragment key={$index}>
                            <label className={ao.cls} style={{"alignItems": "center"}}>
                              <input type="checkbox" checked={ao.on} onChange={ao.toggle} style={{"margin": "0"}} />
                              <span style={{"flex": "1", "fontSize": "13px", "fontWeight": "600"}}>
                                {ao.name}
                              </span>
                              <span style={{"fontSize": "13px", "fontWeight": "600", "fontVariantNumeric": "tabular-nums"}}>
                                {"+ "}{ao.priceD}
                              </span>
                            </label>
                          </React.Fragment>
                        ))}
                      </div>
                    </>
                  ) : null}
                  {v.bk.sSum ? (
                    <>
                      <div style={{"display": "grid", "gridTemplateColumns": "repeat(2, minmax(0, 1fr))", "gap": "12px"}}>
                        <div style={{"border": "1px solid #E5E7EB", "borderRadius": "8px", "padding": "12px 14px", "display": "flex", "flexDirection": "column", "gap": "4px", "fontSize": "13px", "minWidth": "0"}}>
                          <span className="lab" style={{"minWidth": "0", "marginBottom": "4px"}}>
                            {"Patient"}
                          </span>
                          <b style={{"fontWeight": "600"}}>
                            {v.ld.name}
                          </b>
                          <span style={{"color": "#4B5563"}}>
                            {v.ld.phone}
                          </span>
                          <span style={{"color": "#4B5563", "overflow": "hidden", "textOverflow": "ellipsis"}}>
                            {v.ld.emailD}
                          </span>
                        </div>
                        <div style={{"border": "1px solid #E5E7EB", "borderRadius": "8px", "padding": "12px 14px", "display": "flex", "flexDirection": "column", "gap": "4px", "fontSize": "13px", "minWidth": "0"}}>
                          <span className="lab" style={{"minWidth": "0", "marginBottom": "4px"}}>
                            {"Collection"}
                          </span>
                          <b style={{"fontWeight": "600"}}>
                            {v.bk.bankLabel}
                          </b>
                          <span style={{"color": "#4B5563"}}>
                            {v.ld.hospitalD}
                          </span>
                          <span style={{"color": "#4B5563"}}>
                            {"EDD "}{v.ld.eddS}
                          </span>
                        </div>
                      </div>
                      <table className="ct">
                        <thead>
                          <tr>
                            <th scope="col" style={{"width": "70%"}}>
                              {"Item"}
                            </th>
                            <th scope="col" style={{"width": "30%", "textAlign": "right"}}>
                              {"Amount"}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {(v.bk.lines || []).map((li, $index) => (
                            <React.Fragment key={$index}>
                              <tr>
                                <td>
                                  {li.label}
                                </td>
                                <td style={{"textAlign": "right", "fontVariantNumeric": "tabular-nums"}}>
                                  {li.amt}
                                </td>
                              </tr>
                            </React.Fragment>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr>
                            <td style={{"fontWeight": "400", "background": "#FFFFFF", "color": "#4B5563"}}>
                              {"Subtotal"}
                            </td>
                            <td style={{"textAlign": "right", "fontWeight": "400", "background": "#FFFFFF", "fontVariantNumeric": "tabular-nums"}}>
                              {v.bk.subD}
                            </td>
                          </tr>
                          <tr>
                            <td style={{"fontWeight": "400", "background": "#FFFFFF", "color": "#4B5563"}}>
                              {"VAT (5%)"}
                            </td>
                            <td style={{"textAlign": "right", "fontWeight": "400", "background": "#FFFFFF", "fontVariantNumeric": "tabular-nums"}}>
                              {v.bk.vatD}
                            </td>
                          </tr>
                          <tr>
                            <td>
                              {"Total"}
                            </td>
                            <td style={{"textAlign": "right", "fontVariantNumeric": "tabular-nums"}}>
                              {v.bk.totalD}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                      {v.bk.isPriv ? (
                        <>
                          <div style={{"display": "flex", "alignItems": "center", "gap": "10px", "flexWrap": "wrap"}}>
                            <span style={{"fontSize": "13px", "fontWeight": "600", "color": "#4B5563", "marginRight": "4px"}}>
                              {"Send payment link via"}
                            </span>
                            {(v.bk.chans || []).map((ch, $index) => (
                              <React.Fragment key={$index}>
                                <label className={`chip ${ch.cls}`} style={{"paddingRight": "14px"}}>
                                  <input type="checkbox" checked={ch.on} onChange={ch.toggle} style={{"margin": "0", "accentColor": "#0E7490"}} />
                                  {ch.label}
                                </label>
                              </React.Fragment>
                            ))}
                          </div>
                        </>
                      ) : null}
                      {v.bk.isPub ? (
                        <>
                          <div style={{"padding": "10px 14px", "borderRadius": "8px", "background": "#ECFDF5", "color": "#065F46", "fontSize": "13px"}}>
                            {"No payment needed. After confirming, create the enrollment from this lead."}
                          </div>
                        </>
                      ) : null}
                    </>
                  ) : null}
                  {v.bk.sDone ? (
                    <>
                      <div role="status" style={{"display": "flex", "flexDirection": "column", "alignItems": "center", "gap": "8px", "textAlign": "center", "padding": "6px 0 4px"}}>
                        <span style={{"width": "52px", "height": "52px", "borderRadius": "50%", "background": "#ECFDF5", "color": "#047857", "display": "flex", "alignItems": "center", "justifyContent": "center"}}>
                          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                            <path d="M20 6 9 17l-5-5"></path>
                          </svg>
                        </span>
                        <span style={{"fontSize": "20px", "fontWeight": "600"}}>
                          {v.bk.doneTitle}
                        </span>
                        <span style={{"fontSize": "13px", "color": "#4B5563"}}>
                          {"Booking reference "}
                          <b style={{"color": "#111827", "fontVariantNumeric": "tabular-nums"}}>
                            {v.bk.ref}
                          </b>
                        </span>
                      </div>
                      <div style={{"border": "1px solid #E5E7EB", "borderRadius": "8px", "padding": "6px 16px"}}>
                        <div className="kv" style={{"fontSize": "13px"}}>
                          <span>
                            {"Patient"}
                          </span>
                          <span>
                            {v.ld.name}{" \u00b7 "}{v.ld.lid}
                          </span>
                        </div>
                        <div className="kv" style={{"fontSize": "13px"}}>
                          <span>
                            {"Banking type"}
                          </span>
                          <span>
                            {v.bk.bankLabel}
                          </span>
                        </div>
                        <div className="kv" style={{"fontSize": "13px"}}>
                          <span>
                            {"Services"}
                          </span>
                          <span>
                            {v.bk.planLabel}
                          </span>
                        </div>
                        <div className="kv" style={{"fontSize": "13px"}}>
                          <span>
                            {v.bk.amtLabel}
                          </span>
                          <span style={{"fontWeight": "600", "fontVariantNumeric": "tabular-nums"}}>
                            {v.bk.totalD}
                          </span>
                        </div>
                        <div className="kv" style={{"fontSize": "13px"}}>
                          <span>
                            {v.bk.sentLabel}
                          </span>
                          <span>
                            {v.bk.sentTo}
                          </span>
                        </div>
                        <div className="kv" style={{"fontSize": "13px"}}>
                          <span>
                            {"Status"}
                          </span>
                          <span>
                            <span className="pill p-fu">
                              {v.bk.statusLabel}
                            </span>
                          </span>
                        </div>
                      </div>
                      <div style={{"display": "flex", "flexDirection": "column", "gap": "8px"}}>
                        <span style={{"fontSize": "13px", "fontWeight": "600"}}>
                          {"What happens next"}
                        </span>
                        <ol style={{"margin": "0", "paddingLeft": "20px", "display": "flex", "flexDirection": "column", "gap": "6px", "fontSize": "13px", "color": "#374151"}}>
                          {(v.bk.nextSteps || []).map((ns, $index) => (
                            <React.Fragment key={$index}>
                              <li>
                                {ns.t}
                              </li>
                            </React.Fragment>
                          ))}
                        </ol>
                      </div>
                    </>
                  ) : null}
                </div>
                <div style={{"padding": "14px 24px", "borderTop": "1px solid #E5E7EB", "display": "flex", "justifyContent": "space-between", "alignItems": "center", "gap": "12px", "flexWrap": "wrap"}}>
                  <div>
                    {v.bk.canBack ? (
                      <>
                        <button className="btn2" onClick={v.bk.back}>
                          {"Back"}
                        </button>
                      </>
                    ) : null}
                    {v.bk.canCopy ? (
                      <>
                        <button className="btn2" onClick={v.bk.copy}>
                          {v.bk.copyLabel}
                        </button>
                      </>
                    ) : null}
                  </div>
                  <div style={{"display": "flex", "alignItems": "center", "gap": "14px"}}>
                    {v.bk.showTotal ? (
                      <>
                        <span style={{"fontSize": "13px", "color": "#4B5563"}}>
                          {"Subtotal "}
                          <b style={{"color": "#111827", "fontSize": "15px", "fontVariantNumeric": "tabular-nums"}}>
                            {v.bk.subD}
                          </b>
                        </span>
                      </>
                    ) : null}
                    <button className="btn" onClick={v.bk.next} disabled={v.bk.ctaDisabled}>
                      {v.bk.cta}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : null}
        {v.cl ? <CreateLead key={v.clKey} {...v.clOpts} hidden={v.clHide} onOpenLead={v.peekLead} onClose={v.closeCreate} onCreate={v.createLead} /> : null}
        {v.cl && v.clHide ? (
          <div className="resume" role="status">
            <span>{"You have an unfinished new lead"}</span>
            <button className="btn2" onClick={v.closeCreate}>{"Discard"}</button>
            <button className="btn" onClick={v.resumeCreate}>{"Back to Create Lead"}</button>
          </div>
        ) : null}
        {v.toast ? (
          <div className="toast" role="status" style={{"display": "flex", "alignItems": "center", "gap": "14px"}}>
            {v.toast.lead ? <Icon name="check" size={16} color="#4ADE80" /> : null}
            <span>{v.toast.msg}</span>
            {v.toast.lead ? <button className="toast-a" onClick={v.openToastLead}>{"View lead"}</button> : null}
          </div>
        ) : null}
      </main>
    </div>
  );
}
