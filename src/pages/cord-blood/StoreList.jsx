// The Leads and Enrollments lists on phones and tablets. l: the list prepared by mobileList() in CrmStore.jsx.
import React from 'react';
import MobileList from '../../components/MobileList.jsx';
import { fmtD } from '../../data/bdData.js';
import { RANGES } from '../../data/ranges.js';
import { useCrm } from '../../store/context.js';

export const when = (s) => fmtD(new Date(s.replace(',', '')));
export const edd = (r) => (r.edd ? <>{'EDD: ' + r.eddD}{r.soon ? <span className="soon">{r.soonLabel}</span> : null}</> : null);

export default function StoreList({ l, mobile }) {
  const { notify, openProf } = useCrm();
  return <MobileList p={{ ...l, toast: notify, m: { ...mobile, search: l.search }, ranges: RANGES.past, profile: openProf, scopes: [], scope: 'all', ctx: (r) => ({ toast: notify, open: r.open, to: r.to, enroll: l.enroll, book: l.book }) }} />;
}
