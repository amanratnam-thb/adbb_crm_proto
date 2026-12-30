// Picklists of the Business Development forms. Assumed where the design does not show the values.
import { CITY } from './contacts.js';

export const ACC_TYPES = ['Hospital', 'Clinic', 'Doctor', 'Corporate', 'Insurance Provider', 'TPA'];
export const CATEGORIES = ['A Plus', 'A', 'B', 'C'];
export const ACC_STATUS = ['Prospect', 'Empanelling', 'Active Contracted', 'Inactive'];
export const DATA_QUALITY = ['Verified', 'Self Verified', 'Unverified'];
export const SALUTATIONS = ['Dr', 'Mr', 'Mrs', 'Ms'];
export const GENDERS = ['Female', 'Male', 'Prefer not to say'];
export const ROLE_TYPES = ['Clinical', 'Administrative', 'Procurement', 'Finance', 'Human Resources', 'Insurance'];
export const AUTHORITY = ['Decision Maker', 'Influencer', 'Champion', 'Gatekeeper'];
export const CHANNELS = ['Phone', 'Email', 'WhatsApp'];
export const STRENGTH = ['Strong', 'Moderate', 'Weak', 'New'];
export const CON_STATUS = ['Active', 'Inactive'];
export const FREQUENCY = ['Weekly', 'Every 2 weeks', 'Monthly', 'Quarterly', 'As needed'];
export const LEAD_SOURCES = ['Manually Created', 'Website', 'Phone', 'Email', 'Event'];
export const LEAD_CHANNELS = ['Walk In', 'Tender RFP', 'Trade Show', 'Website', 'Referral', 'Conference'];
export const INTERESTS = ['Cord Blood Banking', 'Cord Tissue Banking', 'Public Donation', 'Corporate Benefit', 'Antenatal Education'];
export const LEAD_STATUS = ['New', 'Contacted', 'Qualified', 'Converted', 'Disqualified'];
export const PRIORITIES = ['High', 'Medium', 'Low'];
export const OUTCOMES = ['Positive', 'Neutral', 'Negative'];
export const TASK_TYPES = ['Internal', 'Callback', 'Approval', 'Site Visit', 'Follow Up', 'Email', 'Contract Renewal'];
export const TASK_STATUS = ['Pending', 'In Progress', 'Done', 'Cancelled'];
// Country > emirate or region > cities.
export const UAE = 'United Arab Emirates';
export const GEO = {
  [UAE]: Object.keys(CITY).reduce((m, c) => { (m[CITY[c]] = m[CITY[c]] || []).push(c); return m; }, {}),
  'Saudi Arabia': { 'Riyadh': ['Riyadh'], 'Makkah': ['Jeddah', 'Makkah'], 'Eastern Province': ['Dammam', 'Al Khobar'] },
  'Oman': { 'Muscat': ['Muscat'], 'Dhofar': ['Salalah'], 'Al Buraimi': ['Al Buraimi'] },
  'Qatar': { 'Doha': ['Doha'], 'Al Rayyan': ['Al Rayyan'] },
  'Bahrain': { 'Capital': ['Manama'], 'Muharraq': ['Muharraq'] },
  'Kuwait': { 'Al Asimah': ['Kuwait City'], 'Hawalli': ['Hawalli', 'Salmiya'] }
};

