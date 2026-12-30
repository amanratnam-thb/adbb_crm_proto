// Form fields shared by the Create Lead, Create Contact and Create Task modals.
import React from 'react';
import { Select, Icon } from './ui.jsx';

const CODES = [['+971', '🇦🇪', 'UAE'], ['+966', '🇸🇦', 'Saudi Arabia'], ['+968', '🇴🇲', 'Oman'], ['+974', '🇶🇦', 'Qatar'], ['+973', '🇧🇭', 'Bahrain'], ['+965', '🇰🇼', 'Kuwait'], ['+91', '🇮🇳', 'India'], ['+92', '🇵🇰', 'Pakistan'], ['+44', '🇬🇧', 'UK']];
export const EMAIL_OK = (s) => /^\S+@\S+\.\S+$/.test(s);

// `action` sits at the right end of the label row.
export function Field({ id, label, req, children, span, action }) {
  return (
    <div className="fl" style={span ? { gridColumn: 'span ' + span } : null}>
      <div className="fl-t"><label htmlFor={id}>{label}{req ? <span className="req" aria-hidden="true">{' *'}</span> : null}</label>{action}</div>
      {children}
    </div>
  );
}

// opts: strings, or { value, label }. `clear` adds a button that empties an optional field.
export function Pick({ id, value, onChange, ph, opts, disabled, locked, bad, clear }) {
  return (
    <div className="sw">
      <Select id={id} className={`in ${bad ? 'bad' : ''}`} style={{ paddingRight: clear && value ? '58px' : '36px' }} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled || locked}>
        <option value="">{ph}</option>
        {opts.map((o) => (o.value ? <option key={o.value} value={o.value}>{o.label}</option> : <option key={o}>{o}</option>))}
      </Select>
      {clear && value && !disabled && !locked ? <button type="button" className="clr" aria-label="Clear" title="Clear" onClick={() => onChange('')}><Icon name="x" size={12} /></button> : null}
      <span className="cv"><Icon name={locked ? 'lock' : 'down'} size={14} color="#6B7280" /></span>
    </div>
  );
}

// Country code and number. With onSearch it also shows a Search button, and Enter searches.
export function PhoneField({ id, code, phone, onCode, onPhone, bad, onSearch, canSearch, autoFocus }) {
  const country = (CODES.find((c) => c[0] === code) || CODES[0])[2];
  return (
    <div className={`phn ${bad ? 'bad' : ''}`}>
      <div className="phn-c">
        <Select className="phn-s" value={code} onChange={(e) => onCode(e.target.value)}>
          {CODES.map((c) => <option key={c[0]} value={c[0]}>{c[1] + ' ' + c[0]}</option>)}
        </Select>
      </div>
      <input id={id} inputMode="tel" autoComplete="off" placeholder="50 146 4653" aria-label={'Phone number, ' + country} value={phone} onChange={(e) => onPhone(e.target.value)} autoFocus={autoFocus}
        onKeyDown={(e) => { if (onSearch && e.key === 'Enter') { e.preventDefault(); if (canSearch) onSearch(); } }} />
      {onSearch ? <button type="button" className="phn-b" onClick={onSearch} disabled={!canSearch}><Icon name="search" size={14} />{'Search'}</button> : null}
    </div>
  );
}
