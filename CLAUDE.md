# ADBB Cord Blood Operations CRM: prototype handoff

Clickable prototype of the Cord Blood Operations workspace that THB is building for Abu Dhabi Biobank (ADBB). It was designed iteratively in a Claude design canvas and ported here to React + Vite. All data is sample data held in memory; there is no backend.

## Run it

```
npm install
npm run dev
```

Deep links (they match the design artboards):

| URL | Screen |
| --- | --- |
| `/` | Leads list |
| `/?screen=detail&lead=ananya` | Lead details (ready to enroll) |
| `/?screen=enrollments` | Enrollments |
| `/?screen=enrollment&enr=ENR-26-0412` | Enrollment details |
| `/?screen=detail&lead=fatima&modal=enroll` | Create Enrollment form |
| `/?screen=calls` | Call Logs (`/?screen=call&call=ID` for one call) |
| `/?screen=bulk` | Bulk Upload |
| `/?screen=contacts` | Contacts (patients) |
| `/?screen=tasks` | Tasks |
| `/?modal=create` | Create Lead modal |
| `/?screen=enrollment&enr=ENR-26-0420&modal=plan` | Book Services, step 1 |
| `/?screen=enrollment&enr=ENR-26-0420&modal=summary` | Book Services, review |
| `/?screen=enrollment&enr=ENR-26-0420&modal=done` | Book Services, confirmation |

## Code layout

| Path | What it is |
| --- | --- |
| `src/logic.js` | All data, business rules and view state. `renderVals()` computes everything a screen shows. Start here. |
| `src/template.jsx` | All markup as one JSX function (generated, see below). |
| `src/CreateLead.jsx` | Create Lead modal (own draft state, validation). `createLead()` in `logic.js` adds the lead to the list. |
| `src/enrollments.js` | Enrollment records, statuses and funnel. `enrOf(leadId)` finds a lead's enrollment. |
| `src/CreateEnrollment.jsx`, `src/EnrollmentDetail.jsx` | Create Enrollment form (with simulated Emirates ID scan) and the enrollment details page. |
| `src/parts.jsx` | Shared by the details pages: progress path (`Strip`, full-width chevrons, enrollments and deals only), tab contents, info cards, attachments, audit trail. |
| `src/callLogs.js`, `src/CallLogs.jsx` | Call log sample data, the Call Logs list and the call details page. |
| `src/BulkUpload.jsx` | Bulk Upload for Cord Blood Operations: template columns, file checks and record creation. |
| `src/contacts.js`, `src/CreateContact.jsx` | Shared contacts (patients) list and the Create Contact modal. |
| `src/bdForms.jsx`, `src/AccountDetail.jsx`, `src/DealDetail.jsx`, `src/ContactDetail.jsx`, `src/ContactMessages.jsx` | Business Development create forms, the account, deal and contact details pages, and the SMS and email modals. |
| `src/form.jsx` | Form fields shared by the create modals: `Field`, `Pick`, `PhoneField`. |
| `src/ui.jsx` | In-app dropdowns (`Select`, `MultiSelect`), the More Filters panel, the workspace switcher and icons. Never use OS-native `<select>` menus. |
| `src/styles.css` | Shared classes (chips, pills, tables, tabs, journey strip, modal). Most other styling is inline. |
| `src/bd.jsx`, `src/BDWorkspace.jsx` | The shared `ListPage` with its module configs, and the workspace that shows a list or a details page. |
| `src/MobileList.jsx`, `src/bdCards.jsx`, `src/cbCards.jsx` | The lists on phones and tablets, and what each module's cards show. |
| `src/responsive.css`, `src/Mobile.jsx` | Phone and tablet styles, and the bottom menu, sheets, profile page and signed-out screen. |
| `src/App.jsx`, `src/main.jsx`, `src/dclogic.js` | Thin React wrapper. `DCLogic` is a plain `React.Component`. |
| `design/` | The original design canvas files (`Main.dc.html` plus wrapper artboards). Reference only; they need the canvas runtime to render. |
| `tools/dc2jsx.py` | Converter from `design/Main.dc.html` to `src/`. `npm run regen` reruns it and overwrites `template.jsx`, `logic.js` and `styles.css`. |

`src/` is now edited by hand. Do not run `npm run regen`: it would overwrite the edits. The natural next step is to split `template.jsx` into components (Sidebar, LeadsList, LeadDetail, BookServicesModal, Enrollments) and move to the team's real stack.

## Design language

- Type scale (see top of `styles.css`): 11px table headers, labels, tags, pills; 12px meta; 13px body and controls; 15px section titles; 20px page titles.
- Mutually exclusive views are tabs under the page title (lead Status, enrollment view). Toggle filters are chips under "Needs attention", in the same toolbar row as search and More Filters.
- Logos: `public/adbb-logo.png` (expanded sidebar), `public/adbb-mark.png` (collapsed), `public/thb-logo-trim.png` / `thb-mark.png` (Powered by THB).

- Font: Inter 400/500/600. Brand cyan `#1AB4D8` (buttons, active nav), dark teal `#0E7490` (links, active states, current journey step), light cyan surfaces `#EAF8FC` and `#E6F7FB`.
- Colour is kept sparse. Lead status: New filled brand blue, Follow-up outlined brand blue, Converted green, Denied and Invalid grey. Lead score is coloured text (green above 80, orange 50 to 80, red below 50). Priority dots are shades of brand blue. Tags, EDD countdowns and avatars are grey.
- No em dashes in UI copy.
- The live site is on Netlify's free plan, which pins a badge to the bottom right. The rules at the end of `styles.css` (`#nl-badge-frame`) keep buttons clear of it.

## Phones and tablets

All rules are in `src/responsive.css`, loaded after `styles.css`. Desktop (1200px and up) is not affected by it. Check new screens at 390, 820 and 1180px.

- Up to 1199px: the sidebar becomes a bottom menu (`BottomNav`), and the avatar opens a profile page with workspace switching and Sign out. Inputs are 16px, because iOS zooms into smaller ones.
- Up to 1023px: every `table.t` row becomes a card, two per row on tablets. `watchTables()` copies the column headings onto the cells, so new tables need no extra markup. This is for tables on details pages and in Bulk Upload; the lists have their own cards.
- Up to 719px: one column, full-screen forms and panels. Details pages show the update form before the history.
- Lists have their own design up to 1023px, from reference screenshots: `src/MobileList.jsx` draws it, and `src/bdCards.jsx` (Business Development) and `src/cbCards.jsx` (Cord Blood) say what each card and search show. `ListPage` keeps the state, except for Leads and Enrollments, which keep theirs in `logic.js` (`mobileList()`). It has chips (My / Team / All for accounts, statuses elsewhere), a search field picker, "Needs attention" toggles in Cord Blood, a filter sheet that also holds ownership, date and sort, Show more instead of pages, and a floating + button. Send Report shares the CSV through the phone's share sheet, or downloads it.
- The bottom menu shows the modules in `BAR` (`template.jsx`). Referral Leads and Bulk Upload are on the profile page.
- On these cards priority is red, cyan and grey, as in the references (Mandatory tasks red, High orange). Desktop keeps the shades of blue.
- Details pages use the classes `dt`, `dt-h` (header), `dt-l` (summary column), `dt-b` (tab body), `dt-m` (main) and `dt-p` (update panel) as hooks for these rules.
- Sign out shows a placeholder screen. There is no real sign-in.

## Screens and behaviour

Left nav order (`CBO_NAV` in `logic.js`): Call Logs, Leads, Enrollments, Tasks, Contacts, Bulk Upload.

**Call Logs**
- List uses the shared `ListPage` with a config in `src/CallLogs.jsx`. Tabs: Open, Closed. Links counts the leads and tasks of every contact on the number.
- Details: caller card, Upcoming Appointments (placeholder data), and tabs Call Log Details, Transactions, Activity History, Trace (telephony events, assumed).
- Call Log Details: search by number or MRN, select or add a contact (links it to the call), then Associated Leads and Tasks for the number.
- Dispose Call closes the call with a disposition (`DISPOSITIONS`, assumed list) and remarks. A contact is required unless the disposition is in `NO_CONTACT`.
- Create Lead/Task pre-fills the caller. Placing calls is simulated.

**Bulk Upload**
- Leads only (`PROFILES` in `src/BulkUpload.jsx` holds the columns). Template and Read Me are real downloads.
- Uploaded .csv files are really checked. One error rejects the whole file; otherwise the records are created. The output file lists the result per row. Up to 1000 rows. Leads are matched to a contact by phone and name, or a contact is created.
- Cord Blood Operations only. Business Development has no Bulk Upload.

**Leads list**
- "Needs attention" chips: EDD < 21 days, Enrollment pending (patient agreed, no enrollment yet). They combine with AND.
- Status chips: All, New, Follow-up, Converted, Denied, Invalid. Picking a status opens a Sub-status chip row for it.
- Counts on every chip update with the other active filters.
- Search matches name, phone, hospital and lead ID (Enrollments: name, MRN and enrollment ID).
- The first column shows lead ID (clickable), name, phone and tags. That column is sticky on the left and Created at is sticky on the right.

**Lead details**
- The lead ends when the patient agrees to go ahead with the collection: status Converted, or sub-status Ready to enroll (`canEnroll()`). Services and payment are not on the lead, and it has no progress strip.
- Header: breadcrumb ending in `Lead #LD-26-XXXX`, name with status and sub-status, and Create Enrollment, enabled once the patient has agreed. One enrollment per lead; afterwards the button becomes View Enrollment.
- Left column: Demographics card.
- Tabs: Lead Details, Associated Leads, Communication History, Associated Tasks, Activity History.
- Lead Details tab, middle column: one Lead Information card, a plain list of labels and values (source, type, score, hospital, EDD, then the statuses, priority and enrollment), then a condensed Audit Trail.
- Lead Details tab, right column: the Update Lead form (banking type, hospital, EDD, lead status, lead sub-status, priority, assignee, attachments). Lead type, lead source and Emirates ID are read-only: the first two show in Lead Information, the last in Demographics. Saving writes "Field: old → new" to the Audit Trail.

**Create Lead modal**
- Opened from Create Lead on the Leads list. Sections: Patient details (phone with Search, Emirates ID, Select Patient), Other details, Clinical, Pipeline. Required: phone, patient, lead source, lead status, lead sub-status, priority. Sources are `SOURCES`, sub-statuses per status are `SUBS`, agents are `AGENTS` in `logic.js`. Lead type is locked to Cord Blood Bank.
- Patient: search the phone number, then pick from the contacts on it, or use Create contact, which selects the new contact. Picking a patient fills Emirates ID and email. Changing the number clears the patient.
- Potential duplicates (`duplicateLeads()` in `src/contacts.js`): for the prototype, selecting any patient always shows 2 leads on that number, one Follow-up and one Denied, with created and last updated dates. Unless the patient has a real sample lead with that status, these are demo leads: they have a details page but are not in the Leads list. The real system should look up real leads by phone. It never blocks creation.
- The lead ID opens lead details. The form is hidden, not closed, and a bar offers Back to Create Lead or Discard.
- Creating a lead adds it to the top of the list with the next `LD-26-XXXX` ID, the chosen status and sub-status, and a placeholder lead score (`newScore()`), then shows a toast with View lead.

**Book Services drawer** (slides in from the right, opened from an enrollment that has no services yet)
- Private: Banking & plan (Bronze, Silver, Gold), then Add-ons, then Review, then Confirmation.
- Public: Banking type, then Review with the AED 0 plan, then Confirmation.
- Review shows Subtotal, VAT 5% and Total. Private sends a payment link by SMS, WhatsApp or Email; public confirms the booking.
- Private booking keeps the enrollment at Payment pending until payment is done (payment link, or Mark as paid in the Services card), then moves it to Consent pending. Public booking has no payment and moves straight to Consent pending. Each step is logged in the history.

**Enrollments**
- A separate entity from the lead, always linked to one lead (`leadId`). It starts once the patient agrees to go ahead. Services, payment, consent, kit, sample and refund are tracked here only.
- Create form: name, phone, email, Emirates ID, banking type, hospital, EDD and assignee come from the lead. Scan EID fills salutation, name, Emirates ID, date of birth, gender, nationality and address (simulated from the sample contact). Services are booked afterwards, from the enrollment.
- Values are copied, so later edits on the lead do not change the enrollment, or the other way round.
- Statuses (`E_STATUS`): Payment pending (default; locked until payment is done or public banking is booked), Consent pending, Consent Signed, Kit Received, Sample Collected, Sample received at lab, Sample approved, Sample rejected, Refund processed.
- Funnel (`E_PATH`): Enrollment created, Payment Done, Consent Signed, Sample Collected, Sample received at lab, Sample approved / rejected (one step that shows the outcome once known). Kit Received and Refund processed are statuses without a step, so the funnel keeps the furthest step reached.
- Details page tabs: Enrollment Details (starts with the progress path, as on the lead), Activity History, Transactions (payment, plus the refund once processed), Communication History (empty state only).
- Left column: Demographics, Services (booking and payment) and Dispatch cards.
- Create Dispatch (header button, available once payment is done, `src/Dispatch.jsx`): right-side drawer with one or more sample kit numbers, driver name, handoff date and time. A kit number can't be dispatched twice. Saved dispatches show in the Dispatch card under Demographics, newest first, and in the history. Saving does not change the enrollment status.
- Update Enrollment: status, banking type, hospital, EDD, assignee, attachments.
- List: tabs per status, a Linked lead column, chips for EDD < 21 days, Missed collection, Certificate issued.

**Contacts** (patients)
- Config `cbContacts` in `src/bd.jsx`; data in `src/contacts.js`. Every sample lead except the invalid one has a contact, plus 14 other patients, some sharing a number with family. City and Emirate replace the reference screenshot's Pincode, since the UAE has no postal codes.
- Row actions: Create lead (patient pre-filled) and Create task (needs an existing lead, since tasks link to a lead).

**Tasks**
- Config `cbTasks` in `src/bd.jsx` (reuses the BD `ListPage`); data, rules, roles and statuses in `src/cbTasksData.js`.
- Tasks are raised by the system from the rules in `TASK_RULES` or created by hand. Most sample tasks are Certificate approval, Refund request and Reconsenting required (`FOCUS`); the trigger for Reconsenting required is an assumption. One more rule, contract renewal, raises tasks in Business Development, assigned to the account owner.
- Columns: Task (ID, type, description), Related to (lead name, lead ID, lead created date), Source (System or Manual), Assignee, Priority (Mandatory, High, Normal), Created on, Due by, Status (sticky).
- Status tabs: Open, In Progress, On Hold, Completed, Cancelled. "All Records" dropdown for My / Team / All. Chips: Overdue, Mandatory, Assigned to me.
- Create Task (`src/CreateTask.jsx`): same layout as Create Lead. Picking an automated task type pre-fills role, priority and due date from its rule. Every task links to one lead. New tasks appear at the top of the list.

**Profile menu** (`ProfileMenu` in `src/ui.jsx`)
- Avatar at the top right: name, email, Profile, Replay workspace welcome, Start guided tour, Sign out. The items only show a toast. The user is a placeholder in `logic.js` (`user`).

## Data notes

- 20 sample leads (12 enrolled, 2 of them at Payment pending: one with a link sent, one with no services booked) with Emirati names, masked UAE mobile numbers (`+971 5X ••• XXXX`) and `example.com` emails.
- Hospitals are ADBB's publicly announced partners: Danat Al Emarat, Corniche, Kanad, and NMC Royal (Abu Dhabi, Khalifa City, MBZ City) and NMC Specialty (Abu Dhabi, Al Ain). Confirm NMC Specialty Al Ain is still active; NMC's own page does not list it.
- All prices are AED placeholders: Bronze 6,500, Silver 9,500, Gold 13,500, and add-ons 2,000 to 4,000.
- "Today" is fixed to 16 Dec 2026 (`TODAY` in `logic.js`) so EDD countdowns stay stable.

## Business Development workspace

Switch workspace in the sidebar, or open `/?ws=bd&mod=accounts` (also `leads`, `deals`, `contacts`, `activity`, `tasks`, `referral`). Add `&modal=create` to open that module's create form.

- `src/bd.jsx`: one generic `ListPage` driven by a config per module (`MODULES`): columns, status tabs, search fields, date-range field, More Filters fields and CSV report columns. Add a column or filter there, not in `template.jsx`.
- `src/bdData.js`: fictional, seeded sample data (31 accounts, 57 contacts, 46 B2B leads, 38 deals, 44 activities, 45 tasks, 64 referral leads). Deals are in USD or AED, regions are UAE emirates. The logged-in user is `ME` (Maryam Al Blooshi); `TEAM` drives the My / Team / All toggle.
- Every list page has: My / Team / All toggle, status tabs with counts, search, ID search, date-range presets, More Filters, Download report (CSV), sortable columns and pagination.
- Accounts, deals and contacts open a details page. Other row links show a toast: their pages are not designed yet. Referral leads can't be created here: the list has no create button.
- Create forms (`src/bdForms.jsx`): Account, Contact, Lead, Deal, Activity, Task, based on reference screenshots and adapted for the UAE (AED, Emirate, P.O. Box). `useForm` holds the draft, errors and field builders; `Shell` is the modal frame. Saving adds the record to the top of its list in `bdData.js`.
- Contact, deal and activity pickers only list records of the chosen account, and clear when it changes. Create contact next to a contact picker adds one to that account and selects it. A contact can have several accounts (`accounts`).
- Create Account ends with Location search (`src/LocationPicker.jsx`): Leaflet map with OpenStreetMap tiles (needs internet). Search uses a fixed list of UAE areas and fills Area, Emirate and City; clicking the map or dragging the pin only sets the coordinates (`geo`).
- Account names must be unique, since records link by account name. A rename is passed on by `renameAccount()`.
- Account details (`src/AccountDetail.jsx`, `/?ws=bd&mod=accounts&account=B2BA-00004`): summary card and tabs Details (address, Account History, Update Account panel), Contacts, Deals, Activity, Leads, Tasks and Engagement History. The record tabs reuse the module lists (`ListPage` with `embed`), limited to the account. Both histories come from `eventsOf()`: the account and every linked record.
- Opening a record from another record's page remembers where it came from (`bdFrom` in `logic.js`), so Back returns there.
- Deals: values are in `bdData.js`. Stages `STAGES` (Qualification, Preparation, Submission & Negotiation, Contracting, Closed), sub-statuses `SUB_STATUS` (Won and Lost only when the stage is Closed, see `subsFor()`; leaving Closed clears them), types `DEAL_TYPES` (locked after creation), `UNITS`, `CURRENCIES` (USD default; the other options are assumptions). `probOf()` suggests the win probability until it is typed by hand. Changing the currency never converts amounts. A deal counts as open until its stage is Closed.
- Deal details (`src/DealDetail.jsx`, `/?ws=bd&mod=deals&deal=B2BD-00114`): stage and sub-status large in the header, then Account and the Deal Details tab, which starts with the progress path as on the lead and enrollment pages, followed by Deal Information, Audit Trail and the Update Deal panel (stage, sub-status, operating unit, currency, value, win probability, expected close, assignee, attachments).
- Contact details (`src/ContactDetail.jsx`, `/?ws=bd&mod=contacts&contact=B2BC-00067`): Demographics card with Send SMS and Send Email, tabs Details and Linked Accounts, Contact History (updates, messages and activities with the contact) and the Update Contact panel. Last Contacted is the latest activity or message. Renaming a contact updates its name on linked records (`renameContact()`).
- Send SMS and Send Email (`src/ContactMessages.jsx`) are simulated. SMS picks a template from `TEMPLATES` (placeholder texts), fills its placeholders and shows a preview. Email has From and To locked; the sender address is a placeholder.
- New Lead, New Deal and New Activity in the header open the form (`newBd` in `logic.js`). Create activity on an account row pre-fills the account.
- Activity was called Visits; the code still says `visits`. Types are `ACTIVITY_TYPES` in `bdData.js`, shown in the first column of the list.
- Geofencing toggle on Create Activity: only for Onsite Visit and Field Visit (`GEO_TYPES`), on by default. The check-in distance is only recorded when it is on; other types show a dash.
- Check out on an open activity opens the Check Out modal (`BdCheckoutForm`): time (not before check-in), outcome, location, probability of conversion to business (0 to 100), remarks and next action, all required. It moves the activity to its outcome tab; remarks and next action are only in the report so far.
- Check-in and check-out locations are simulated from the account's area. They are kept for every activity type, including Teams Meeting, Email and Call (decided).

## Open questions for the product owner

1. Banking type stays editable on a paid enrollment (decided). The plan, amount and Paid status do not change with it. Is a refund or extra charge needed when it changes?
2. Emirates ID scan: confirm the reader and which fields it returns. Address and salutation may not be available from the card.
3. VAT at 5%: confirm whether cord blood banking is standard-rated or exempt.
4. Audit Trail and Activity History show the same feed. Suggested split: Audit = field changes, Activity = calls, messages and tasks.
5. Payment links need expiry and resend rules; what happens to an enrollment whose link expires?
6. Rebooking: block, replace, or cancel an unpaid link first?
7. Sub-status should be required on save so chip counts add up.
8. Lead ID format (`LD-26-0398`): confirm and whether it resets yearly.
9. Accessibility: white text on `#1AB4D8` is about 2.4:1, below WCAG AA. It matches the current brand, so it was kept.
10. Patient agreement is marked by status Converted or sub-status Ready to enroll: should there be only one way?
11. Should enrollment-stage tasks (kit, collection, refund) link to the enrollment instead of the lead?
12. Call dispositions, the Trace tab events and the upload template columns are assumptions: confirm with ADBB.
13. Business Development forms: picklists not visible in the references (data quality, role type, relationship strength, contact status, frequency of visit) are assumptions.
14. Account location search: choose the map and geocoding service. The prototype uses OpenStreetMap tiles and a fixed list of UAE areas.
15. Deals: which currencies are needed besides USD?
16. SMS templates and the sender email address are placeholders: ADBB to supply. The 5 km geofence limit is an assumption.
