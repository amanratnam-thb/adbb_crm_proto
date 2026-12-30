// Book Services drawer: /cord-blood/enrollments/:id/book-services. The steps and prices come from store/booking.js.
import React from 'react';
import { useCrm } from '../../../store/context.js';

export default function BookServices() {
  const v = useCrm();
  return (
    <>
      <div className="ov dr" onMouseDown={(e) => { if (e.target === e.currentTarget) v.bk.close(); }}>
        <div className="md dr" role="dialog" aria-modal="true" aria-labelledby="bk-title">
          <div style={{"padding": "18px 24px", "borderBottom": "1px solid #E5E7EB", "display": "flex", "justifyContent": "space-between", "alignItems": "flex-start", "gap": "16px"}}>
            <div>
              <h2 id="bk-title" style={{"margin": "0", "fontSize": "20px", "fontWeight": "600", "color": "#111827"}}>
                {"Book Services"}
              </h2>
              <div style={{"marginTop": "4px", "fontSize": "13px", "color": "#4B5563"}}>
                {v.bk.p.name}{" \u00b7 Enrollment #"}{v.bk.p.id}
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
                    {v.bk.prefPriv ? (
                      <>
                        <span className="pill p-new">
                          {"From enrollment"}
                        </span>
                      </>
                    ) : null}
                  </label>
                  <label className={v.bk.pubCls} style={{"alignItems": "center"}}>
                    <input type="radio" name="bk-bank" checked={v.bk.isPub} onChange={v.bk.pickPub} style={{"margin": "0"}} />
                    <span style={{"flex": "1", "fontSize": "13px", "fontWeight": "600"}}>
                      {"Public banking"}
                    </span>
                    {v.bk.prefPub ? (
                      <>
                        <span className="pill p-new">
                          {"From enrollment"}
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
                      {v.bk.p.name}
                    </b>
                    <span style={{"color": "#4B5563"}}>
                      {v.bk.p.phone}
                    </span>
                    <span style={{"color": "#4B5563", "overflow": "hidden", "textOverflow": "ellipsis"}}>
                      {v.bk.p.email}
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
                      {v.bk.p.hospital}
                    </span>
                    <span style={{"color": "#4B5563"}}>
                      {"EDD "}{v.bk.p.eddD}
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
                      {"No payment needed. After confirming, the enrollment moves to Consent pending."}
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
                      {v.bk.p.name}{" \u00b7 "}{v.bk.p.id}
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
  );
}
