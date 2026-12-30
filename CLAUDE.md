# ADBB Cord Blood Operations CRM: prototype handoff

Clickable prototype of the Cord Blood Operations workspace that THB is building for Abu Dhabi Biobank (ADBB). It was designed iteratively in a Claude design canvas and ported here to React + Vite. All data is sample data held in memory; there is no backend.

## Run it

```
npm install
npm run dev
```

## URLs

Defined in `src/routing/paths.js`; routes are in `src/App.jsx` (React Router 6). Pattern: `/<workspace>/<module>/<record ID>/<tab or action>`. Never write a path by hand: use `listPath`, `newPath`, `recordPath`, `homePath`.

| URL | Screen |
| --- | --- |
| `/` | Redirects to `/cord-blood/leads` |
| `/cord-blood/{call-logs, leads, enrollments, tasks, contacts, bulk-upload}` | Cord Blood modules |
| `/business-development/{accounts, leads, deals, contacts, activities, tasks, referral-leads}` | Business Development modules |
| `/cord-blood/leads/new` | Create form over the list. Every module with a create form has `/new` |
| `/cord-blood/leads/LD-26-0398` | Lead (ready to enroll). Tabs: `/associated-leads`, `/communication`, `/tasks`, `/activity` |
| `/cord-blood/leads/LD-26-0398/enrollments/new` | Create Enrollment form |
| `/cord-blood/enrollments/ENR-26-0412` | Enrollment. Tabs: `/activity`, `/transactions`, `/communication` |
| `/cord-blood/enrollments/ENR-26-0420/book-services` | Book Services drawer. For demos, `?step=review` or `?step=confirmation` opens a later step |
| `/cord-blood/enrollments/ENR-26-0412/dispatches/new` | Create Dispatch drawer, once payment is done |
| `/cord-blood/call-logs/1797391748.786` | Call. Tabs: `/transactions`, `/activity`, `/trace` |
| `/business-development/accounts/B2BA-00004` | Account. Tabs: `/contacts`, `/deals`, `/activities`, `/leads`, `/tasks`, `/engagement-history` |
| `/business-development/deals/B2BD-00114` | Deal. Tab: `/activity` |
| `/business-development/contacts/B2BC-00067` | Contact. Tab: `/linked-accounts` |
| `<record>/edit` | Update form, full screen on phones and tablets. On desktop it is next to the details |
| `/profile`, `/signed-out`, `/admin` | Profile, signed-out page, Admin placeholder |

- The first tab of a record is the record's own URL. IDs are not case-sensitive. Unknown IDs and addresses show `NotFoundPage`.
- Forms with a URL close with the browser's Back button (`useCloseTo`). Forms opened from a row or a call (Create Lead from a contact, Check Out, Dispose Call, SMS, email) stay on the page's URL.
- Opening a record from another record passes `from` in the history state, so the page's Back button returns to that record and tab (`useOpenRecord`, `useBack`).
- Lists keep their search, filters and page while a record is open: Leads and Enrollments in the store, the others with `useSticky`. They are not in the URL, and a refresh clears them, as it does all changes to data.
- The old addresses (`/?screen=...`, `/?ws=bd&mod=...`) redirect to the new ones (`legacyPath`).
- `public/_redirects` makes Netlify serve the app for every address. Another host needs the same rule.

## Code layout

Each page is one file, downloaded only when it is opened (`lazy` in `App.jsx`).

| Path | What it is |
| --- | --- |
| `src/App.jsx`, `src/main.jsx` | Routes and start-up. Add a page to `PAGES`. |
| `src/routing/` | `paths.js` (workspaces, modules, URLs) and `hooks.jsx` (tabs, closing forms, Back, record links, remembered list settings). |
| `src/layout/` | Frame around every page: `AppLayout`, `Sidebar`, `Header`, and `Mobile.jsx` (bottom menu, slide-up sheets, workspace button, My details). |
| `src/pages/cord-blood/<module>/`, `src/pages/business-development/<module>/` | One folder per module: the list page (`LeadsPage.jsx`), the record page (`LeadPage.jsx`), its forms, and `list.jsx` with the list's title, tabs, columns, filters, report columns and mobile cards. |
| `src/pages/*.jsx` | Profile, signed-out, admin and not-found pages. |
| `src/components/` | Shared UI: `ListPage` (the list every module uses, except Leads and Enrollments on desktop), `MobileList` (lists on phones and tablets), `ui.jsx` (`Select`, `MultiSelect`, More Filters, icons; never use OS-native `<select>` menus), `form.jsx` (`Field`, `Pick`, `PhoneField`), `parts.jsx` (parts of the details pages: progress path, tabs, cards, audit trail), `cells.jsx` (table cells and card parts), `bdFormKit.jsx` (`useForm` and the frame of the Business Development forms), `Dialog`, `UpdatePanel`, `SendReport`, `DateRange`, `LocationPicker`. |
| `src/store/` | `CrmStore.jsx`: Cord Blood leads and enrollments with their edits, lists and app-wide state. `renderVals()` computes what the screens read with `useCrm()`. Helpers: `records.js` (rules and display values), `lists.js`, `booking.js`, `format.js`. |
| `src/data/` | Sample data and picklists. `leads.js`, `enrollments.js`, `contacts.js` (patients), `callLogs.js`, `cbTasksData.js` for Cord Blood; `bdData.js`, `bdPicklists.js` for Business Development. `contacts.js` and `bdData.js` both export `contacts`: patients and business contacts. |
| `src/styles/` | `styles.css` (shared classes; most other styling is inline) and `responsive.css` (phones and tablets). |
| `design/`, `tools/dc2jsx.py` | The original design canvas files and the converter that made the first version. Reference only. Do not run `npm run regen`: it writes outdated files into `src/`. |

Files must not import each other in a circle: it makes the dev server reload in a loop.

## Design language

- Type scale (see top of `styles.css`): 11px table headers, labels, tags, pills; 12px meta; 13px body and controls; 15px section titles; 20px page titles.
- Mutually exclusive views are tabs under the page title (lead Status, enrollment view). Toggle filters are chips under "Needs attention", in the same toolbar row as search and More Filters.
- Logos: `public/adbb-logo.png` (expanded sidebar), `public/adbb-mark.png` (collapsed), `public/thb-logo-trim.png` / `thb-mark.png` (Powered by THB).

- Font: Inter 400/500/600. Brand cyan `#1AB4D8` (buttons, active nav), dark teal `#0E7490` (links, active states, current journey step), light cyan surfaces `#EAF8FC` and `#E6F7FB`.
- Colour is kept sparse. Lead status: New filled brand blue, Follow-up outlined brand blue, Converted green, Denied and Invalid grey. Lead score is coloured text (green above 80, orange 50 to 80, red below 50). Priority dots are shades of brand blue. Tags, EDD countdowns and avatars are grey.
- No em dashes in UI copy.
- The live site is on Netlify's free plan, which pins a badge to the bottom right. The rules at the end of `styles.css` (`#nl-badge-frame`) keep buttons clear of it.

## Phones and tablets

All rules are in `src/styles/responsive.css`, loaded after `styles.css`. Desktop (1200px and up) is not affected by it. Check new screens at 390, 820 and 1180px.

- Up to 1199px: the sidebar becomes a bottom menu (`BottomNav`), and the avatar opens the profile page. The workspace button at the top (`WorkspaceButton`) opens the list of workspaces from the bottom. Inputs are 16px, because iOS zooms into smaller ones.
- Up to 1023px: every `table.t` row becomes a card, two per row on tablets. `watchTables()` copies the column headings onto the cells, so new tables need no extra markup. This is for tables on details pages and in Bulk Upload; the lists have their own cards.
- Up to 719px: one column, full-screen forms and panels.
- Lists have their own design up to 1023px, from reference screenshots: `MobileList.jsx` draws it, and `mobile` in each module's `list.jsx` says what the cards and search show. `ListPage` keeps the state, except for Leads and Enrollments, which keep theirs in `CrmStore.jsx` (`mobileList()`) and have their cards in their page file. It has chips (My / Team / All for accounts, statuses elsewhere), a search field picker, "Needs attention" toggles in Cord Blood, a filter sheet that also holds ownership, date and sort, Show more instead of pages, and a floating + button.
- The bottom menu shows the modules in `WORKSPACES` (`paths.js`) that are not marked `false`. Referral Leads and Bulk Upload are on the profile page.
- Update forms (lead, enrollment, account, deal, contact) are a panel on desktop. Up to 1023px `UpdatePanel` shows a button fixed above the bottom menu, on every tab, that opens the form full screen. It closes after saving and stays open on errors.
- The profile page shows name, email, role and team. My details (read-only: also phone and online status) opens from there and from the desktop profile menu. Phone, role, team and status are placeholders in `CrmStore.jsx` (`user`).
- On these cards priority is red, cyan and grey, as in the references (Mandatory tasks red, High orange). Desktop keeps the shades of blue.
- Details pages use the classes `dt`, `dt-h` (header), `dt-l` (summary column), `dt-b` (tab body), `dt-m` (main) and `dt-p` (update panel, from 1024px) as hooks for these rules.
- Sign out shows a placeholder screen. There is no real sign-in.

## Screens and behaviour

Left nav order (`WORKSPACES` in `paths.js`): Call Logs, Leads, Enrollments, Tasks, Contacts, Bulk Upload.

**Call Logs**
- List uses the shared `ListPage` with the config `call-logs/list.jsx`. Tabs: Open, Closed. Links counts the leads and tasks of every contact on the number.
- Details: caller card, Upcoming Appointments (placeholder data), and tabs Call Log Details, Transactions, Activity History, Trace (telephony events, assumed).
- Call Log Details: search by number or MRN, select or add a contact (links it to the call), then Associated Leads and Tasks for the number.
- Dispose Call closes the call with a disposition (`DISPOSITIONS`, assumed list) and remarks. A contact is required unless the disposition is in `NO_CONTACT`.
- Create Lead/Task pre-fills the caller. Placing calls is simulated.

**Bulk Upload**
- Leads only (`PROFILES` in `BulkUploadPage.jsx` holds the columns). Template and Read Me are real downloads.
- Uploaded .csv files are really checked. One error rejects the whole file; otherwise the records are created. The output file lists the result per row. Up to 1000 rows. Leads are matched to a contact by phone and name, or a contact is created.
- Cord Blood Operations only. Business Development has no Bulk Upload.

**Send Report** (every list, except Contacts on phones and tablets)
- Reports only go out by email; there is no download. The modal asks for an official email ID (prefilled with the user's, personal providers such as Gmail are refused) and a date range: presets, or From and To. Sending is simulated.
- The list's search and filters apply. Its date filter only pre-selects the dates.
- Columns: `csv` in each module config. Leads: ID, name, phone, score, banking type, lead type, hospital, EDD, assignee, source, priority, created at, sub-status, status. Enrollments: ID, name, MRN, linked lead, EDD, hospital, banking type, plan, assignee, enrolled on, payment, status.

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
- Opened from Create Lead on the Leads list. Sections: Patient details (phone with Search, Emirates ID, Select Patient), Other details, Clinical, Pipeline. Required: phone, patient, lead source, lead status, lead sub-status, priority. Sources are `SOURCES`, sub-statuses per status are `SUBS`, agents are `AGENTS` in `data/leads.js`. Lead type is locked to Cord Blood Bank.
- Patient: search the phone number, then pick from the contacts on it, or use Create contact, which selects the new contact. Picking a patient fills Emirates ID and email. Changing the number clears the patient.
- Potential duplicates (`duplicateLeads()` in `data/contacts.js`): for the prototype, selecting any patient always shows 2 leads on that number, one Follow-up and one Denied, with created and last updated dates. Unless the patient has a real sample lead with that status, these are demo leads: they have a details page but are not in the Leads list. The real system should look up real leads by phone. It never blocks creation.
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
- Create Dispatch (header button, available once payment is done, `enrollments/Dispatch.jsx`): right-side drawer with one or more sample kit numbers, driver name, handoff date and time. A kit number can't be dispatched twice. Saved dispatches show in the Dispatch card under Demographics, newest first, and in the history. Saving does not change the enrollment status.
- Update Enrollment: status, banking type, hospital, EDD, assignee, attachments.
- List: tabs per status, a Linked lead column, chips for EDD < 21 days, Missed collection, Certificate issued.

**Contacts** (patients)
- Config `contacts/list.jsx`; data in `data/contacts.js`. Every sample lead except the invalid one has a contact, plus 14 other patients, some sharing a number with family. City and Emirate replace the reference screenshot's Pincode, since the UAE has no postal codes.
- Row actions: Create lead (patient pre-filled) and Create task (needs an existing lead, since tasks link to a lead).

**Tasks**
- Config `tasks/list.jsx`; data, rules, roles and statuses in `data/cbTasksData.js`. The lead in Related to links to its page.
- Tasks are raised by the system from the rules in `TASK_RULES` or created by hand. Most sample tasks are Certificate approval, Refund request and Reconsenting required (`FOCUS`); the trigger for Reconsenting required is an assumption. One more rule, contract renewal, raises tasks in Business Development, assigned to the account owner.
- Columns: Task (ID, type, description), Related to (lead name, lead ID, lead created date), Source (System or Manual), Assignee, Priority (Mandatory, High, Normal), Created on, Due by, Status (sticky).
- Status tabs: Open, In Progress, On Hold, Completed, Cancelled. "All Records" dropdown for My / Team / All. Chips: Overdue, Mandatory, Assigned to me.
- Create Task (`tasks/CreateTask.jsx`): same layout as Create Lead. Picking an automated task type pre-fills role, priority and due date from its rule. Every task links to one lead. New tasks appear at the top of the list.

**Profile menu** (`ProfileMenu` in `ui.jsx`)
- Avatar at the top right: name, email, My details, Replay workspace welcome, Start guided tour, Sign out. Replay and the tour only show a toast. The user is a placeholder in `CrmStore.jsx` (`user`).

## Data notes

- 20 sample leads (12 enrolled, 2 of them at Payment pending: one with a link sent, one with no services booked) with Emirati names, masked UAE mobile numbers (`+971 5X ••• XXXX`) and `example.com` emails.
- Hospitals are ADBB's publicly announced partners: Danat Al Emarat, Corniche, Kanad, and NMC Royal (Abu Dhabi, Khalifa City, MBZ City) and NMC Specialty (Abu Dhabi, Al Ain). Confirm NMC Specialty Al Ain is still active; NMC's own page does not list it.
- All prices are AED placeholders: Bronze 6,500, Silver 9,500, Gold 13,500, and add-ons 2,000 to 4,000.
- "Today" is fixed to 16 Dec 2026 (`TODAY` in `store/format.js` and the data files) so EDD countdowns stay stable.

## Business Development workspace

Switch workspace in the sidebar, or open `/business-development/accounts`.

- One generic `ListPage` driven by a config per module (`list.jsx` in the module's folder): columns, status tabs, search fields, date-range field, More Filters fields and report columns (`csv`, the columns for the emailed report; not used until there is a backend). Add a column or filter there.
- `data/bdData.js`: fictional, seeded sample data (31 accounts, 57 contacts, 46 B2B leads, 38 deals, 44 activities, 45 tasks, 64 referral leads). Deals are in USD or AED, regions are UAE emirates. The logged-in user is `ME` (Maryam Al Blooshi); `TEAM` drives the My / Team / All toggle.
- Every list page has: My / Team / All toggle, status tabs with counts, search, ID search, date-range presets, More Filters, Send Report, sortable columns and pagination.
- Accounts, deals and contacts open a details page. Other row links show a toast: their pages are not designed yet. Referral leads can't be created here: the list has no create button.
- Create forms (one file per module, for example `accounts/AccountForm.jsx`): Account, Contact, Lead, Deal, Activity, Task, based on reference screenshots and adapted for the UAE (AED, Emirate, P.O. Box). `useForm` holds the draft, errors and field builders; `Shell` is the modal frame. Saving adds the record to the top of its list in `bdData.js`.
- Contact, deal and activity pickers only list records of the chosen account, and clear when it changes. Create contact next to a contact picker adds one to that account and selects it. A contact can have several accounts (`accounts`).
- Create Account ends with Location search (`LocationPicker.jsx`): Leaflet map with OpenStreetMap tiles (needs internet). Search uses a fixed list of UAE areas and fills Area, Emirate and City; clicking the map or dragging the pin only sets the coordinates (`geo`).
- Account names must be unique, since records link by account name. A rename is passed on by `renameAccount()`.
- Account details (`accounts/AccountPage.jsx`): summary card and tabs Details (address, Account History, Update Account panel), Contacts, Deals, Activity, Leads, Tasks and Engagement History. The record tabs reuse the module lists (`ListPage` with `embed`), limited to the account. Both histories come from `eventsOf()`: the account and every linked record.
- Deals: values are in `bdData.js`. Stages `STAGES` (Qualification, Preparation, Submission & Negotiation, Contracting, Closed), sub-statuses `SUB_STATUS` (Won and Lost only when the stage is Closed, see `subsFor()`; leaving Closed clears them), types `DEAL_TYPES` (locked after creation), `UNITS`, `CURRENCIES` (USD default; the other options are assumptions). `probOf()` suggests the win probability until it is typed by hand. Changing the currency never converts amounts. A deal counts as open until its stage is Closed.
- Deal details (`deals/DealPage.jsx`): stage and sub-status large in the header, then Account and the Deal Details tab, which starts with the progress path as on the lead and enrollment pages, followed by Deal Information, Audit Trail and the Update Deal panel (stage, sub-status, operating unit, currency, value, win probability, expected close, assignee, attachments).
- Contact details (`contacts/ContactPage.jsx`): Demographics card with Send SMS and Send Email, tabs Details and Linked Accounts, Contact History (updates, messages and activities with the contact) and the Update Contact panel. Last Contacted is the latest activity or message. Renaming a contact updates its name on linked records (`renameContact()`).
- Send SMS and Send Email (`contacts/ContactMessages.jsx`) are simulated. SMS picks a template from `TEMPLATES` (placeholder texts), fills its placeholders and shows a preview. Email has From and To locked; the sender address is a placeholder.
- New Lead, New Deal and New Activity in the header open the form at the module's `/new` URL. Create activity on an account row pre-fills the account.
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
