// Create Activity form (check in).
// Saves the record at the top of its list in bdData.js, then calls onCreate(message, record). preset pre-fills fields.
import React from 'react';
import { useForm, isoLocal, resetOn, dealOpts, accOf, conOf, nextId, Shell, Sec, Grid, accNames, depPh } from '../../../components/bdFormKit.jsx';
import { ME, TODAY, GEO_TYPES, visits, ACTIVITY_TYPES, ASSIGNEES } from '../../../data/bdData.js';
import { placeOf, LocationField } from './LocationField.jsx';
import useContactPick from '../contacts/useContactPick.jsx';

export default function BdVisitForm({ preset, onClose, onCreate }) {
  const f = useForm('bv', { account: '', contact: '', assignee: ME, second: [], type: '', deal: '', geofence: true, checkIn: isoLocal(TODAY), ...preset }, (d) => ({
    account: d.account ? '' : 'Select an account', contact: d.contact ? '' : 'Select the contact met', assignee: d.assignee ? '' : 'Select an assignee',
    type: d.type ? '' : 'Select an activity type', checkIn: d.checkIn ? '' : 'Enter the check-in time'
  }), (n, k, v, old) => { if (k === 'assignee') n.second = n.second.filter((x) => x !== v); return resetOn('contact', 'deal')(n, k, v, old); });
  const { d } = f, [contact, modal] = useContactPick(f, 'contact', 'Contact met', true), dls = dealOpts(d.account), acc = accOf(d.account);
  const place = placeOf(acc), canFence = GEO_TYPES.includes(d.type);
  const save = () => {
    const c = conOf(d.contact);
    const r = Object.assign({}, d, { id: nextId('B2BV-', visits), contact: c.name, contactId: c.id, checkIn: new Date(d.checkIn), checkOut: null, outcome: '', outcomeTab: 'Checked in', location: place, geofence: canFence && d.geofence, distance: canFence && d.geofence ? 0.1 : null });
    visits.unshift(r); onCreate('Checked in at ' + r.account + ' (' + r.id + ')', r);
  };
  return (
    <Shell f={f} title="Create Activity" button="Check In" onClose={onClose} onSave={save} child={modal}>
      <Sec title="Activity details">
        <Grid>
          {f.pick('type', 'Activity type', ACTIVITY_TYPES, { req: true })}
          {f.pick('account', 'Account', accNames(), { req: true })}
          {contact}
          {f.pick('assignee', 'Assignee', ASSIGNEES, { req: true })}
          {f.multi('second', 'Secondary assignee(s)', ASSIGNEES.filter((a) => a !== d.assignee), 'Select secondary assignees')}
          {f.pick('deal', 'Linked deal', dls, { disabled: !dls.length, ph: dls.length ? undefined : depPh(d, 'deals') })}
        </Grid>
      </Sec>
      <Sec title="Check-in">
        <Grid two>
          {f.text('checkIn', 'Check-in time', { req: true, type: 'datetime-local' })}
          <LocationField label="Check-in location" place={place} />
          {canFence ? f.toggle('geofence', 'Geofencing', d.geofence ? 'On: checks the distance from the account' : 'Off: the distance is not checked') : null}
        </Grid>
      </Sec>
    </Shell>
  );
}

