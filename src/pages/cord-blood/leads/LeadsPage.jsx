// Leads list: /cord-blood/leads. Its search and filters live in the shared store (CrmStore.jsx).
import React from 'react';
import { Link } from 'react-router-dom';
import SendReport from '../../../components/SendReport.jsx';
import { join, call } from '../../../components/cells.jsx';
import { Icon, FilterButton, Pager } from '../../../components/ui.jsx';
import StoreList, { edd, when } from '../StoreList.jsx';
import { useCrm } from '../../../store/context.js';

const LEAD = { New: 's-new', 'Follow-up': 's-fu', Converted: 'p-con', Denied: 'p-inv', Invalid: 'p-inv' };
const PRIO = { High: '#E5484D', Medium: '#1AB4D8', Low: '#B0B5BD' };
// The cards on phones and tablets, see MobileList.jsx.
const CARD = {
  dateInHeader: true,
  card: (r, c) => ({ title: r.name, id: r.lid, dot: [r.priority, PRIO[r.priority] || PRIO.Low], tags: [[r.status, LEAD[r.status]], [r.subStatus, 'p-inv']],
    lines: [join(call(r.phone, c), <>{'Score: '}<span className={`sc ${r.scoreCls}`}>{r.score}</span></>), join(r.banking, r.hospital), edd(r)], foot: { text: 'Created: ' + when(r.created) },
    action: r.enrPending ? { label: 'Create Enrollment', go: () => c.enroll(r.id) } : null })
};

export default function LeadsPage() {
  const v = useCrm();
  if (v.mLeads) return <StoreList l={v.mLeads} mobile={CARD} />;
  return (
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
            <input type="search" aria-label="Search leads" placeholder="Search by name, phone, hospital" value={v.lq} onChange={(e) => v.setLq(e.target.value)} />
          </label>
          <FilterButton fields={v.leadFilterFields} applied={v.lf} onApply={v.setLf} />
          <SendReport className="tb" report={v.leadReport} toast={v.notify} />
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
                    <Link className="lid" to={r.to} aria-label={`Open lead ${r.lid}`}>{r.lid}</Link>
                    <Link className="lnk" to={r.to}>{r.name}</Link>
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
        <div className="m-only"><Pager pager={v.lPager} toTop /></div>
      </div>
    </>
  );
}
