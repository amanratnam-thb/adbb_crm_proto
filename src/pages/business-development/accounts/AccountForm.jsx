// Create Account form.
// Saves the record at the top of its list in bdData.js, then calls onCreate(message, record). preset pre-fills fields.
import React from 'react';
import LocationPicker from '../../../components/LocationPicker.jsx';
import { useForm, nextId, now, Shell, Sec, Grid } from '../../../components/bdFormKit.jsx';
import { accounts, ME, ASSIGNEES, REGIONS } from '../../../data/bdData.js';
import { GEO, UAE, ACC_TYPES, CATEGORIES, ACC_STATUS, DATA_QUALITY } from '../../../data/bdPicklists.js';

// Checks and linked fields, shared with the Update Account panel. self: the account being edited, if any.
export const accountRules = (self) => ({
  check: (d) => ({
    name: !d.name.trim() ? 'Enter the account name' : (accounts.some((a) => a !== self && a.name.toLowerCase() === d.name.trim().toLowerCase()) ? 'An account with this name already exists' : ''),
    type: d.type ? '' : 'Select an account type', status: d.status ? '' : 'Select a status', assignee: d.assignee ? '' : 'Select an assignee', region: d.region ? '' : 'Select a sales region',
    area: d.area.trim() ? '' : 'Enter the area', city: d.city ? '' : (d.state ? 'Select a city' : 'Select the emirate, then the city')
  }),
  onSet: (n, k, v) => {
    if (k === 'country') Object.assign(n, { state: '', city: '' });
    if (k === 'state') n.city = (GEO[n.country][v] || []).length === 1 ? GEO[n.country][v][0] : '';
    if (k === 'assignee') n.second = n.second.filter((x) => x !== v);
    return n;
  }
});
export default function BdAccountForm({ onClose, onCreate }) {
  const rules = accountRules(null), f = useForm('ba', {
    name: '', legacy: '', type: '', category: '', status: '', salesList: false, quality: '', assignee: ME, second: [], region: '',
    addr1: '', addr2: '', area: '', country: UAE, state: '', city: '', pobox: '', website: '', remarks: '', geo: null
  }, rules.check, rules.onSet);
  const { d } = f, states = GEO[d.country] || {}, cities = states[d.state] || [], uae = d.country === UAE;
  const save = () => {
    const r = Object.assign({}, d, { id: nextId('B2BA-', accounts), name: d.name.trim(), area: d.area.trim(), created: now(), createdBy: ME, updated: now(), openDeals: 0 });
    accounts.unshift(r); onCreate('Account ' + r.id + ' created for ' + r.name, r);
  };
  return (
    <Shell f={f} title="Create Account" onClose={onClose} onSave={save}>
      <Sec title="Account information">
        <Grid>
          {f.text('name', 'Account name', { req: true, focus: true })}
          {f.text('legacy', 'Legacy code')}
          {f.pick('type', 'Account type', ACC_TYPES, { req: true })}
          {f.pick('category', 'Category', CATEGORIES)}
          {f.pick('status', 'Status', ACC_STATUS, { req: true })}
          {f.toggle('salesList', 'On sales list', d.salesList ? 'Enabled' : 'Disabled')}
          {f.pick('quality', 'Data quality', DATA_QUALITY)}
        </Grid>
      </Sec>
      <Sec title="Ownership & territory">
        <Grid>
          {f.pick('assignee', 'Assignee', ASSIGNEES, { req: true })}
          {f.multi('second', 'Secondary assignee(s)', ASSIGNEES.filter((a) => a !== d.assignee), 'Select secondary assignees')}
          {f.pick('region', 'Sales region', Object.keys(REGIONS), { req: true })}
        </Grid>
      </Sec>
      <Sec title="Location details">
        <Grid two>{f.text('addr1', 'Address line 1')}{f.text('addr2', 'Address line 2')}</Grid>
        <Grid>
          {f.text('area', 'Area', { req: true })}
          {f.pick('country', 'Country', Object.keys(GEO), { fixed: true })}
          {f.pick('state', uae ? 'Emirate' : 'Region', Object.keys(states))}
          {f.pick('city', 'City', cities, { req: true, disabled: !cities.length, ph: cities.length ? undefined : 'Select ' + (uae ? 'an emirate' : 'a region') + ' first' })}
          {f.text('pobox', 'P.O. Box')}
          {f.text('website', 'Website')}
        </Grid>
        {f.area('remarks', 'Remarks')}
        {f.wrap('geo', 'Location search', {}, (
          <LocationPicker id="ba-geo" value={d.geo} city={d.city} onChange={f.set('geo')}
            onPlace={(p) => f.setD((x) => Object.assign({}, x, { geo: { lat: p.lat, lng: p.lng }, area: p.area, country: UAE, state: p.emirate, city: p.city }))} />
        ))}
      </Sec>
    </Shell>
  );
}

