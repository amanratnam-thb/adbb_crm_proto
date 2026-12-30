import React, { useEffect, useState } from 'react';
import { Icon } from '../../../components/ui.jsx';

// Locations are simulated: they follow the activity's account, so no device permission is asked for.
export const placeOf = (acc) => (acc ? acc.area + ', ' + acc.region : 'Al Bateen, Abu Dhabi City') + ', UAE';
export function LocationField({ label, place }) {
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!busy) return undefined; const t = setTimeout(() => setBusy(false), 900); return () => clearTimeout(t); }, [busy]);
  return (
    <div className="fl">
      <div className="fl-t"><label>{label}<span className="req" aria-hidden="true">{' *'}</span></label></div>
      <div className="loc">
        <div role="status"><Icon name="pin" size={14} color="#6B7280" />{busy ? 'Getting location…' : place}</div>
        <button type="button" className="ib" aria-label="Refresh location" title="Refresh location" disabled={busy} onClick={() => setBusy(true)}><Icon name="replay" size={16} /></button>
      </div>
    </div>
  );
}

