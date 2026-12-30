// The Update Lead form. A panel next to the details on desktop, /edit on phones and tablets.
import React from 'react';
import UpdatePanel from '../../../components/UpdatePanel.jsx';
import { AttachField } from '../../../components/parts.jsx';
import { Select } from '../../../components/ui.jsx';
import { recordPath } from '../../../routing/paths.js';
import { useCrm } from '../../../store/context.js';

export default function LeadUpdate() {
  const v = useCrm();
  return (
    <UpdatePanel base={recordPath('cbo', 'leads', v.ld.lid)} title="Update Lead" small={v.small} basis={300} save={v.saveLead} saved={v.saved} note="Lead updated. The change is in Activity History.">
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
    </UpdatePanel>
  );
}
