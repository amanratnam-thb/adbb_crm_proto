import React from 'react';
import { useForm, isoLocal, pct, accOf, Shell, Grid, digitsOnly } from '../../../components/bdFormKit.jsx';
import { TODAY, fmtDT } from '../../../data/bdData.js';
import { OUTCOMES } from '../../../data/bdPicklists.js';
import { placeOf, LocationField } from './LocationField.jsx';

// Opened from Check out in the activity list. Closes the given activity.
export default function BdCheckoutForm({ visit, onClose, onCreate }) {
  const f = useForm('bo', { checkOut: isoLocal(visit.checkIn > TODAY ? visit.checkIn : TODAY), outcome: '', conversion: '', remarks: '', next: '' }, (d) => ({
    checkOut: !d.checkOut ? 'Enter the check-out time' : (d.checkOut < isoLocal(visit.checkIn) ? 'Check-out can’t be before the check-in, ' + fmtDT(visit.checkIn) : ''),
    outcome: d.outcome ? '' : 'Select an outcome', next: d.next.trim() ? '' : 'Enter the next action',
    conversion: d.conversion === '' ? 'Enter a rating from 0 to 100' : pct(d.conversion), remarks: d.remarks.trim() ? '' : 'Enter a brief on the activity'
  }));
  const { d } = f, place = placeOf(accOf(visit.account));
  const save = () => {
    Object.assign(visit, { checkOut: new Date(d.checkOut), outcome: d.outcome, outcomeTab: d.outcome, conversion: +d.conversion, remarks: d.remarks.trim(), nextAction: d.next.trim(), checkOutLocation: place });
    onCreate('Checked out of ' + visit.account + ' (' + visit.id + ')', visit);
  };
  return (
    <Shell f={f} title="Check Out" onClose={onClose} onSave={save}>
      <section>
        <div className="fl-h" style={{ marginBottom: '14px' }}>{visit.type + ' · ' + visit.account + ' · ' + visit.id + ' · Checked in ' + fmtDT(visit.checkIn)}</div>
        <Grid>
          {f.text('checkOut', 'Check-out at', { req: true, type: 'datetime-local' })}
          {f.pick('outcome', 'Outcome', OUTCOMES, { req: true })}
          <LocationField label="Check-out location" place={place} />
        </Grid>
        <Grid two>
          {f.wrap('conversion', 'Probability of conversion to business', { req: true }, (
            <div className="rng">
              <input type="range" min="0" max="100" step="5" aria-label="Probability of conversion slider" value={f.errs.conversion ? 0 : d.conversion} onChange={f.set('conversion')} style={{ '--v': (f.errs.conversion ? 0 : d.conversion) + '%' }} />
              <input id={f.id('conversion')} className={`in ${f.isBad('conversion') ? 'bad' : ''}`} inputMode="numeric" autoComplete="off" placeholder="0 to 100" value={d.conversion} onChange={(e) => f.set('conversion')(digitsOnly(e.target.value).slice(0, 3))} />
              <span>{'%'}</span>
            </div>
          ))}
        </Grid>
        {f.area('remarks', 'Remarks', { req: true, max: 500, ph: 'A brief on the activity: topic of discussion, services promoted' })}
        {f.area('next', 'Next action', { req: true })}
      </section>
    </Shell>
  );
}

