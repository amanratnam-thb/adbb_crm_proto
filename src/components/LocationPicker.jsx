// Location search with a map (Leaflet and OpenStreetMap tiles). Used by the Business Development account form.
// Search runs over the sample places below, so nothing typed leaves the browser. The real system needs a geocoding service.
import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useDismiss, Icon } from './ui.jsx';

// area, city, emirate, latitude, longitude (approximate)
const PLACES = [
  ['Al Bateen', 'Abu Dhabi', 'Abu Dhabi', 24.4539, 54.3305], ['Corniche', 'Abu Dhabi', 'Abu Dhabi', 24.475, 54.345], ['Al Mushrif', 'Abu Dhabi', 'Abu Dhabi', 24.4415, 54.383],
  ['Al Maryah Island', 'Abu Dhabi', 'Abu Dhabi', 24.502, 54.39], ['Al Reem Island', 'Abu Dhabi', 'Abu Dhabi', 24.4975, 54.4075], ['Saadiyat Island', 'Abu Dhabi', 'Abu Dhabi', 24.539, 54.434],
  ['Yas Island', 'Abu Dhabi', 'Abu Dhabi', 24.4959, 54.607], ['Mussafah', 'Abu Dhabi', 'Abu Dhabi', 24.356, 54.502], ['Khalifa City', 'Khalifa City', 'Abu Dhabi', 24.4207, 54.5777],
  ['MBZ City', 'MBZ City', 'Abu Dhabi', 24.338, 54.549], ['Al Ain Central', 'Al Ain', 'Abu Dhabi', 24.223, 55.765], ['Al Jimi', 'Al Ain', 'Abu Dhabi', 24.248, 55.733],
  ['Ruwais', 'Ruwais', 'Abu Dhabi', 24.11, 52.73], ['Madinat Zayed', 'Madinat Zayed', 'Abu Dhabi', 23.653, 53.653],
  ['Dubai Healthcare City', 'Dubai', 'Dubai', 25.231, 55.323], ['Jumeirah', 'Dubai', 'Dubai', 25.205, 55.24], ['Al Barsha', 'Dubai', 'Dubai', 25.107, 55.205],
  ['Al Majaz', 'Sharjah', 'Sharjah', 25.324, 55.383], ['Al Nahda', 'Sharjah', 'Sharjah', 25.305, 55.373], ['Al Nuaimiya', 'Ajman', 'Ajman', 25.393, 55.454],
  ['Umm Al Quwain', 'Umm Al Quwain', 'Umm Al Quwain', 25.554, 55.547], ['Al Nakheel', 'Ras Al Khaimah', 'Ras Al Khaimah', 25.795, 55.962], ['Fujairah', 'Fujairah', 'Fujairah', 25.123, 56.336]
].map(([area, city, emirate, lat, lng]) => ({ area, city, emirate, lat, lng, label: Array.from(new Set([area, city, emirate])).join(', ') + ', UAE' }));

const PIN = L.divIcon({
  className: 'lp-pin', iconSize: [30, 38], iconAnchor: [15, 37],
  html: '<svg width="30" height="38" viewBox="0 0 30 38" aria-hidden="true"><path d="M15 1C7.3 1 1 7.2 1 14.8 1 25 15 37 15 37s14-12 14-22.2C29 7.2 22.7 1 15 1Z" fill="#0E7490" stroke="#fff" stroke-width="1.5"/><circle cx="15" cy="15" r="5" fill="#fff"/></svg>'
});

// value: null or { lat, lng }. city: centres the map while there is no pin.
// onPlace gets the place picked in the search; onChange gets positions set on the map, or null when removed.
export default function LocationPicker({ id, value, city, onChange, onPlace }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const ref = useDismiss(open, setOpen);
  const box = useRef(null), map = useRef(null), pin = useRef(null), change = useRef(onChange);
  change.current = onChange;

  useEffect(() => {
    const m = L.map(box.current, { scrollWheelZoom: false }).setView([PLACES[0].lat, PLACES[0].lng], 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>' }).addTo(m);
    const put = (p) => { setQ(''); change.current({ lat: p.lat, lng: p.lng }); };
    m.on('click', (e) => put(e.latlng.wrap()));
    const mk = L.marker(m.getCenter(), { icon: PIN, draggable: true, alt: 'Account location', autoPan: true });
    mk.on('dragend', () => put(mk.getLatLng().wrap()));
    map.current = m; pin.current = mk;
    return () => m.remove();
  }, []);

  const lat = value && value.lat, lng = value && value.lng;
  useEffect(() => {
    if (!value) { pin.current.remove(); return; }
    pin.current.setLatLng([lat, lng]).addTo(map.current);
    if (!map.current.getBounds().contains([lat, lng])) map.current.setView([lat, lng], 14);
  }, [lat, lng]);
  useEffect(() => {
    const p = !value && PLACES.find((x) => x.city === city);
    if (p) map.current.setView([p.lat, p.lng], 12);
  }, [city]);

  const s = q.trim().toLowerCase(), hits = s.length >= 3 ? PLACES.filter((p) => p.label.toLowerCase().includes(s)).slice(0, 6) : [];
  const pick = (p) => { setQ(p.label); setOpen(false); map.current.setView([p.lat, p.lng], 14); onPlace(p); };
  const onKey = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); if (open && hits[hi]) pick(hits[hi]); }
    if (hits.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); setOpen(true); setHi((hi + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length); }
  };
  return (
    <div className="lp">
      <div ref={ref} style={{ position: 'relative' }}>
        <span className="lp-s"><Icon name="search" size={14} color="#6B7280" /></span>
        <input id={id} className="in" style={{ padding: '0 12px 0 34px' }} autoComplete="off" role="combobox" aria-expanded={open && s.length >= 3} placeholder="Type a city or area (at least 3 letters)" value={q}
          onChange={(e) => { setQ(e.target.value); setHi(0); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={onKey} />
        {open && s.length >= 3 ? (
          <ul role="listbox" className="menu">
            {hits.length ? hits.map((p, i) => (
              <li key={p.label} role="option" aria-selected={i === hi} className={`mi ${i === hi ? 'hi' : ''}`} onMouseEnter={() => setHi(i)} onMouseDown={(e) => { e.preventDefault(); pick(p); }}>
                <Icon name="pin" size={14} color="#6B7280" /><span style={{ flex: 1 }}>{p.label}</span>
              </li>
            )) : <li className="lp-n">{'No matches. Click on the map to set the position.'}</li>}
          </ul>
        ) : null}
      </div>
      <div ref={box} className="lp-m" role="region" aria-label="Map" />
      <div className="lp-f">
        <span>{'Search above, or click on the map or drag the pin to set the exact position.'}</span>
        {value ? <span className="lp-c">{lat.toFixed(5) + ', ' + lng.toFixed(5)}<button type="button" className="lk2" onClick={() => { setQ(''); onChange(null); }}>{'Remove pin'}</button></span> : null}
      </div>
    </div>
  );
}
