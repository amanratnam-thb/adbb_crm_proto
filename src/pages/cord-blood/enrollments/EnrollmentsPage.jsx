// Enrollments list: /cord-blood/enrollments. Its search and filters live in the shared store (CrmStore.jsx).
import React from 'react';
import { Link } from 'react-router-dom';
import SendReport from '../../../components/SendReport.jsx';
import { join } from '../../../components/cells.jsx';
import { Icon, FilterButton, Pager } from '../../../components/ui.jsx';
import StoreList, { edd, when } from '../StoreList.jsx';
import { useCrm } from '../../../store/context.js';

// The cards on phones and tablets, see MobileList.jsx.
const CARD = {
  dateInHeader: true,
  card: (r, c) => ({ title: r.name, id: r.id, tags: [[r.status, r.cls]].concat(r.tags.map((t) => [t.label, t.label === 'Missed collection' ? 'p-den' : 'p-con'])),
    lines: [join(r.banking, r.planD), r.hospital, edd(r), join(<button type="button" className="mc-p" onClick={r.openLead}>{'Lead ' + r.lid}</button>, r.mrnD)], foot: { text: 'Enrolled: ' + when(r.created) },
    side: r.plan ? <span className={`mt ${r.payCls}`}>{r.payLabel}</span> : null, action: r.plan ? null : { label: 'Book Services', go: () => c.book(r.id) } })
};

export default function EnrollmentsPage() {
  const v = useCrm();
  if (v.mEnr) return <StoreList l={v.mEnr} mobile={CARD} />;
  return (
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
            <input type="search" aria-label="Search enrollments" placeholder="Search by name, MRN, enrollment ID" value={v.eq} onChange={(e) => v.setEq(e.target.value)} />
          </label>
          <FilterButton fields={v.enrFilterFields} applied={v.ef} onApply={v.setEf} />
          <SendReport className="tb" report={v.enrReport} toast={v.notify} />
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
                    <Link className="lid" to={r.to} aria-label={`Open enrollment ${r.id}`}>{r.id}</Link>
                    <Link className="lnk" to={r.to}>{r.name}</Link>
                    <span className="meta">{r.mrnD}</span>
                    {r.tags.length ? (
                      <span className="tags">
                        {r.tags.map((tg, i) => <span key={i} className={`tag ${tg.cls}`}>{tg.label}</span>)}
                      </span>
                    ) : null}
                  </td>
                  <td><Link className="lk2 num" style={{"padding": "0"}} to={r.leadTo} aria-label={`Open lead ${r.lid}`}>{r.lid}</Link></td>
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
        <div className="m-only"><Pager pager={v.ePager} toTop /></div>
      </div>
    </>
  );
}
