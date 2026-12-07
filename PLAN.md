# Implementation and verification

Current policy (2026-10-23): teacher registration grants immediate hosting access. The original approval workflow in the historical verification entries below was removed at the user's request; see the final change entry.

## Milestones
- [x] Inspect workspace, Windows/tool versions, browser inventory, MCP configuration, poster.
- [x] M1: dependency setup, MySQL connection, authentication, join, real teacher/student question flow.
- [x] M2: durable scheduling, reasons/review, reports/history/export, reconnect handling.
- [x] M3: polished dashboard and MV3 student extension, rendered review.
- [x] M4: permission/deadline/duplicate/reconnect tests, launch and deployment documentation.

## Inspection evidence
2026-10-21: empty project directory; Windows 10.0.26200 (Windows 11 build), Python 3.13.5, Node 22.13.0, npm 10.9.2, Git 2.47.1. VS Code and Chrome/Edge executables found. MySQL80 service running, binary `C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe`, config `C:\ProgramData\MySQL\MySQL Server 8.0\my.ini`. No Redis/Docker executable on PATH. Existing MCP config lists node_repl; no Context7 integration/tool. In-app browser available; prototype navigation timed out. Poster extracted successfully. Initial venv ensurepip failed under sandbox; retry underway with broader execution permission.

## Verification log
### Setup and database recovery alternative · 2026-10-22

- Reused Python 3.13.5, Node 22.13.0, installed MySQL 8.0.44, Chrome 155.0.8059.85, and Edge 155.0.4283.62. Installed project dependencies in .venv and node_modules. npm installation reported zero audit vulnerabilities.
- User could not recall the existing MySQL password and authorized an alternative. Reused installed binaries with an isolated `.runtime/mysql` data directory on loopback port 3307. Generated dedicated application/root credentials locally. No password on the original MySQL service was changed or recovered.
- Initial standalone MySQL startup crashed inside optional jemalloc.dll. Local executable/DLL copies omit that optional allocator and use MySQL's standard fallback; installed files remain unchanged. The isolated instance is stable and migrations completed.
- Existing MySQL80 service on port 3306 verified running after setup. The application connects to `areyouthere` on port 3307. Dedicated `test_areyouthere` stores all automated browser/backend records. Checked the real database: zero QA accounts and zero sample sessions.
- Memurai Developer 4.1.2 extracted from the official vendor MSI into ignored `.tools`, with SHA-256 verified. No administrator service installation needed. Real Redis-protocol PING returns PONG on loopback 6379. Its developer-only license and ten-day restart limit are documented in README.md.
- `check_services`: MySQL 8.0.44 / areyouthere connected; Redis PONG. Django migrations and system check passed. All Python modules compiled.

### Backend verification

`backend/manage.py test core --keepdb --noinput`: **24 tests passed** against real MySQL `test_areyouthere`. Coverage includes:

- Student/teacher/outsider permissions and administrator-only approvals.
- Pending or revoked teacher access, owner-only reports and exports.
- Server deadlines, the exact deadline boundary, invalid choices and duplicate submissions.
- Two simultaneous submissions in separate database connections: exactly one 201 and one 409, one committed response.
- Late joining and early closure eligibility, rejoin timestamps, immutable answers and refresh recovery.
- Separate connection/participation/correctness/excuse states, missed reasons, review and short-answer grading.
- Formula-safe CSV, student response privacy, and omission of answer keys from student snapshots.
- Durable scheduled delivery after worker delay, overlap waiting, idempotency and expiry.
- Authenticated socket reconnect and rejection of invalid tickets.

During development, assertions that counted every response in the shared test database were narrowed to the current test question. Test membership timestamps were made explicit to avoid sub-millisecond eligibility ambiguity. The final suite passes with browser fixtures kept separate in the test database.

### Browser and extension verification

The two end-to-end Playwright scenarios passed using **installed Chrome for the dashboard** and **installed Edge for the actual packaged MV3 extension**. Real MySQL and Redis ran behind the temporary test backend. No API response mocks were used.

1. Student registration in the actual extension; teacher login; session creation; code/lobby joining; live MCQ delivery; response and teacher table update; answer preserved after refresh; offline/reconnect recovery; extension badge set/cleared; scheduled short-answer delivery with the worker started after its due time; timeout/missed reason; teacher excuse and note; CSV download; session end; mobile overflow check.
2. Teacher registration waits for approval; administrator approves through the dashboard; the teacher can then create a session.

Rendered screenshots inspected:
- `verification/teacher-overview.png`
- `verification/teacher-live.png`
- `verification/student-extension.png`
- `verification/teacher-mobile.png`

Refinements from browser checks: explicit accessible correct-answer label, higher text contrast and larger secondary text, offline event handling, immediate badge synchronization after answer, mobile title wrapping, and animation-free mobile evidence capture. Excluded database/runtime and test-output directories from Vite's watcher after report rewriting caused a Windows filesystem watcher error.

### Build and local launch

- Strict TypeScript check and dashboard/extension production builds passed. `dist/areyouthere-extension.zip` is generated; `dist/extension` is ready for Load unpacked.
- Two final build attempts encountered Windows memory allocation failures. `scripts/build.mjs` now bounds native thread pools and Node heap locally. The final normal `npm run build` passed with this helper.
- Launch/stop orchestration verified through `scripts/verify.py`: stops only recorded project processes, runs checks in sequence, starts temporary MySQL-backed test services, and restores the real local application afterward.
- Local launch starts Daphne on 8000, Vite on 5173, and the persistent scheduler. Database and Redis remain loopback-only. Scheduler heartbeat verified current. The real administrator login is private in `.runtime/admin-login.txt`, excluded from Git.
- `Launch.cmd`, `Stop.cmd`, `Setup.cmd`, `Verify.cmd`, README.md, and DEPLOYMENT.md are provided. Fresh-machine installation and production deployment are not claimed as tested.

## Remaining limits and user actions

- The supplied Figma site and in-app browser navigation timed out. The poster and written requirements supplied the workflow; rendered inspection used the installed browsers.
- Context7 was unavailable. Official Django/Channels, shadcn/ui, Redis, Chrome extension and Playwright documentation was used. Optional MCP integrations did not block implementation.
- Downloaded Playwright Chromium could not launch (`spawn UNKNOWN`). Installed Edge successfully loaded and exercised the actual MV3 package. Normal-profile Chrome installation was subsequently completed on 2026-10-22 as recorded below. Chrome Web Store publication has not been performed.
- Browser notifications depend on OS/browser settings. Automated badge/worker behavior is verified; visual OS notification delivery and long device-sleep behavior remain unverified. Keep the side panel open during class; background alarms can be delayed and short prompts can finish between checks.
- No public deployment, TLS host, Chrome Web Store account, or production Redis installation was requested/configured locally. DEPLOYMENT.md explains the release steps and required account/server access.

## Chrome installation follow-up · 2026-10-22

User explicitly requested installation in their Chrome profile. Opened Chrome's extension manager, enabled local extension loading, and opened Load unpacked. The Windows folder picker could be observed but could not be targeted by the control tool (element unavailable / point belongs to a separate chrome.exe dialog). User completed the exact `dist/extension` directory selection.

Verified Chrome displayed “Extension loaded”, AreYouThere? · Class participation 1.0.0 enabled, ID `ialbnpndmphkkgoffjgcofeififjpnmj`, and a pinned “Open AreYouThere?” toolbar button. Clicked that button and verified the actual student side panel rendered its email/password form and Create account control. No user credentials were entered. Restarted local MySQL, Redis, backend, scheduler and dashboard through the existing launcher; it reported ready at http://127.0.0.1:5173.

## Remove teacher approval · 2026-10-23

User requested immediate teacher access without administrator approval. Removed the approval field with migration 0002, the API approval endpoint, administrator approval actions, the dashboard approval queue/pending screen, registration warning, and account approval status. REST ownership checks and WebSocket authorization now require the teacher role and session ownership; student restrictions and administrator/staff separation remain enforced. Existing teacher records retain their role and can host directly after migration. Updated bootstrap/demo/test helpers and current documentation.

Verification: all 26 backend tests passed against the separate MySQL test database; TypeScript checking, dashboard and extension production builds, and ZIP packaging passed. The browser registration → create → start test passed twice, including a connected WebSocket, without an administrator. Migration 0002 is applied to the real areyouthere database, the removed field is absent, and all three existing teacher accounts remain. Restored the normal local application; its health endpoint reports database and realtime available.

Regression limits for this change: the broader existing dashboard/actual-MV3 scenario did not complete. Its first attempt reached the scheduled-question flow but the teacher page became blank before Reason review; a second attempt timed out navigating the teacher page. These attempts are failures, not full browser-suite passes. The previously recorded successful extension checks remain historical evidence. Reloading the updated extension in the user's normal Chrome profile was not verified because the native control helper failed with a memory allocation error. The extension build on disk is current. Refreshed the existing in-app dashboard tab after restoring local services.

## Teacher hosting in the extension · 2026-10-23

User clarified that teachers must work from the Chrome extension as well. Added a dedicated compact teacher side panel: session creation and list, lobby/start/end, copyable join code, MCQ and short-answer editing and scheduling, send/close question, live per-student response and connection labels, short-answer grading, missed-reason review, and CSV export. It uses the existing ownership-protected REST and realtime room snapshots; the student panel and wide dashboard remain available. Updated README, SPEC and DESIGN.

Verification: `npm run typecheck` and the dashboard/extension production build plus ZIP packaging passed. The focused test `tests/teacher-extension.spec.ts` passed in installed Edge's actual MV3 runtime against `test_areyouthere`: a newly registered teacher created/started a session in the side panel, a student joined from another tab, the teacher sent an MCQ, the student answered, and the side panel showed the answer after reload. The captured panel screenshot `verification/teacher-extension.png` was inspected for narrow layout. All 26 backend tests passed against the separate MySQL test database. The normal local app was restored and reported ready at 127.0.0.1:5173.

Environment limits: an initial sandboxed attempt could not start the isolated MySQL data directory because its Windows ACL grants that sandbox group read-only access; the approved unsandboxed launch/test worked without altering the system MySQL service. One browser attempt reached teacher session creation, then a second Chrome process returned `ERR_INSUFFICIENT_RESOURCES`; the successful focused test used separate extension and dashboard tabs in one installed Edge process. The earlier comprehensive dashboard/student-extension suite was not rerun to completion for this change. The installed normal Chrome profile was not confirmed reloaded with this new build: Chrome's profile picker showed multiple profiles, and the selected profile window became minimized under user activity before its extension card could be inspected. The new files are in `dist/extension`; click Reload for AreYouThere? at `chrome://extensions` in each desired Chrome profile.

## Session discovery, timing and recovery · 2026-11-06

Implemented the agreed extension workflow: signed-in students see lobby/live classes without codes or participant data, select a class and join with its matching code. Teacher creation forms configure class length, manual/fixed/random delivery, default answer duration, recovery delay and reason-entry duration. Automatic delivery consumes prepared draft questions in order, persists its next timestamp in MySQL, prevents overlapping open questions, and ends classes at their server deadline. Random mode varies the interval within the configured bounds.

Recovery now means a reason prompt after an eligible unanswered question, not a late answer. The form appears automatically after the configured delay and expires at a server-enforced deadline. Reasons still require teacher review; they do not become answers. Existing sessions preserve prior timing defaults and reason behavior. Migration 0003 adds the settings without replacing existing records.

Verification: 30 MySQL backend tests passed on test_areyouthere, covering directory privacy/code matching, recovery timing boundaries and rejection of late answers, persistent delivery/class expiry, random bounds and the existing permission suite. TypeScript and both production builds passed; extension ZIP regenerated. The focused actual MV3 teacher-extension browser flow passed (18.9 seconds), including class-directory joining, an answer, refresh recovery, an intentionally missed question, automatic reason prompt and delivery of that reason to the teacher. Normal app services were restored, applying migration 0003.

Limits: the focused test used the actual teacher extension and student dashboard in one installed Edge process; a full separate-profile Chrome regression was not performed. The user must reload the unpacked extension in each Chrome profile to receive the new build. Keep the student panel open for the automatic recovery prompt; reopening within its time window recovers the form, but a closed panel is not automatically opened. Background recovery notifications and delivery during device sleep are not claimed. All discovery is limited to the server the extension connects to; the current localhost installation is accessible on this computer.

## Prepared questions, repeated check-ins and safe cycles · 2026-12-04

Added a three-part creation form to both extension and dashboard: name/timing, answer/recovery, and preparing questions now versus later. Teachers can prepare separate short-answer or MCQ questions up to the calculated capacity, or configure a repeated question with an Are you there? preset. Repeats create new question records and independent response histories. Prepared questions and the session are created atomically; invalid or oversized plans are rejected without leaving partial sessions.

Capacity counts complete cycles. With class length T, answer A, recovery delay D, reason window R, and quiet interval G, fixed-mode capacity is floor(T / (A + D + R + G)). The first question waits G. Random mode displays a range using its minimum/maximum gaps; actual deliveries can be fewer if the scheduler is delayed. The server checks that the full cycle fits before starting each question. Timers persist in MySQL. Manual, explicitly scheduled and automatic delivery all wait for the previous recovery and applicable quiet interval; opening a new question cannot interrupt recovery. Existing class data is retained by migration 0004.

Verification: the actual Edge MV3 extension creation test tests/class-plan.spec.ts passed, including a 600-second plan with 30-second answer, 10-second delay, 20-second recovery and 60-second gap displaying five questions, and a prepared repeat check-in. verification/class-plan.png was visually inspected at 390px width. Full backend regression initially found two old fixtures marked closed without closed_at; those fixtures were updated with real close timestamps to match the new recovery guard. Final backend/build results are recorded below. The full separate-profile Chrome flow remains unverified; users must Reload their unpacked extension. Repeats require automatic delivery; selecting repeat from manual mode switches the creation form to fixed delivery. Automatic delivery waits safely if no prepared questions remain.
Final checks: all 33 backend tests passed against test_areyouthere (75.080s). Strict TypeScript and both production builds passed; dist/areyouthere-extension.zip regenerated. The final form refinement places the class title first. The normal app was restored after the extension test with migration 0004 applied.

## Sign-in role selection · 2026-12-04
Added a visible Log in as selector (Student / Teacher) to the shared sign-in form in both dashboard and extension. The existing registration role control remains. Login checks a supplied role against the authenticated account before issuing a token; choosing a role never changes account permissions. The focused MySQL role-mismatch test passed after correcting its fixture username to the registration email format. Strict TypeScript, both builds and extension ZIP packaging passed. The actual Edge MV3 teacher-login/class-plan browser test passed (5.9s), and the normal app was restored. Full backend regression was not repeated for this small change. Reload the unpacked extension to use the new form.

## Human-readable teacher timing · 2026-12-04
Replaced raw-second fields in the active session creation form and question editor with paired Minutes and Seconds inputs. Totals and API payloads remain integer seconds, preserving scheduler behavior. Preview and teacher question queues format durations as min/sec. Inputs retain minimum/maximum total validation; removed the unused older SessionSettings creation form. Strict TypeScript and both production builds passed, and the extension ZIP was rebuilt. Actual Edge MV3 class-plan test passed (5.7s): 10 minutes, a 1-minute gap and second-based answer/recovery values still produce the expected five-cycle capacity. Normal local app restored. No backend code changed; backend suite not repeated. Chrome installed-profile reload remains a user step.

## Teacher response sheet · 2026-12-04
User clarified that response delivery works and requested a prettier table/sheet. Added shared ResponseSheet in teacher dashboard and extension, placed prominently after summary metrics. Students are rows, sent questions are columns, with sticky student names and headers, horizontal scrolling, actual answer text, independent participation/correctness/connection state, expandable reason/review context, search, latest-question filtering, manual refresh and existing CSV export. Prior review/grading controls remain available.
Verification: the focused teacher dashboard/actual student MV3 test passed (17.8s) against test_areyouthere; it verified the student name and Queue answer in the new sheet and captured verification/response-sheet.png, which was visually inspected. TypeScript and both builds passed; extension ZIP regenerated. The initial test adaptation needed a narrower Join class locator after the class directory added multiple join buttons; that was a test selector issue. Normal local services restored. No backend behavior changed; backend suite not repeated. Narrow extension rendering uses scrollable columns; this change's actual answer-flow screenshot covers the wide dashboard, and separate-profile Chrome rendering remains unverified.

## Email wrapping in response sheet · 2026-12-04
Constrained sticky student cells and flex text containers, removed inherited nowrap/uppercase formatting from names and emails, and enabled anywhere wrapping so long email addresses stay within their column. Applied limits for dashboard and narrow extension layouts. Strict TypeScript/builds passed and extension ZIP regenerated. The teacher-dashboard/actual-student-extension flow passed (13.8s); refreshed verification/response-sheet.png was inspected. Normal app restored. Notification behavior unchanged: open side panels receive live questions; closed-panel worker polls approximately every 30 seconds and posts a question notification/badge, with click-to-open behavior. No automatic popup or background recovery notification is claimed.

## Optional automatic question and recovery windows · 2026-12-07

Implemented a student-only Auto-open question window preference, off by default and stored locally in each Chrome profile, plus a Test question window control. The background worker opens a separate popup-type Chrome window showing the authenticated class UI for new unanswered questions and eligible recovery prompts. It reuses one window within a class, switches windows when the selected class changes, and closes the owned prompt window when authentication changes. Handled question/recovery event identifiers persist locally so dismissing a window does not cause repeated popups for that event. Notifications/badges remain available when automatic windows are off. No camera, microphone, history, tabs or screen-content permission was added.

Background delivery now uses an authorized Channels socket with 20-second ping/pong, plus the existing 30-second alarm as fallback. Local boundary timers and a one-shot alarm resync at answer/recovery timestamps. Server snapshots determine eligibility and whether a prompt is still open; connection keepalive never updates student last_seen or participation. Added a ping-only consumer response and extended the reconnect test to verify pong. Chrome/OS suspension, disconnected local services and delayed alarms can still prevent short prompts from appearing on time; exact timing through sleep is unverified.

Verification: strict TypeScript and both production builds passed; extension ZIP regenerated. All 34 backend tests passed on test_areyouthere (44.836s). The actual Edge MV3 popup test passed in 18.4s: enabled from UI, panel closed, question window opened automatically, dismissed question did not reopen during a forced resync, recovery window appeared and accepted a reason, and switching the option off prevented the next class's question from opening a window while its badge updated. Initial attempts uncovered a test self-message mistake and a checkbox save-feedback delay; the UI feedback was fixed. Final small-window layout check recorded below. The normal app is restored by the verification helper.

References used: https://developer.chrome.com/docs/extensions/reference/api/windows and https://developer.chrome.com/docs/extensions/how-to/web-platform/websockets . The native user-profile Chrome installation is not automatically reloaded; use Reload on AreYouThere? at chrome://extensions, then enable the student option. Native focus-stealing behavior and visual Windows notifications were not verified in the headless extension test.
Final compact-window verification passed (18.4s); verification/auto-question-window.png was inspected with popup settings collapsed, keeping the question and answer controls prominent. The final test needed its checkbox locator updated for collapsed settings, and one installed Edge process exited unexpectedly before a successful retry. TypeScript/builds and 34 backend tests remain passed; normal services restored. OS focus behavior, sleep recovery and normal-profile Chrome auto-opening are not claimed as verified.

## Login connection recovery · 2026-12-07
Investigated reported Failed to fetch: both 8000 and 5173 refused connections despite stale process records. Started the existing launcher successfully. Backend health and dashboard-proxied health now both return 200 with database/realtime true. A login request with intentionally invalid probe credentials reached the auth endpoint and returned its expected 400 credentials response. No real account credentials used or modified; no application code changed. Actual user login remains for the user to retry after refreshing.

## Attendance sheet · 2026-12-08

Teacher views now offer separate Attendance sheet (default) and Report tabs in both dashboard and extension. Joined students appear through the existing transactional membership notification and realtime snapshot, even before any checkpoint is completed. Attendance rows show Joined/time, per-checkpoint status, completed eligible count, answered, raw misses, teacher-excused misses, counted misses, missed percentage and Present/Absent/Pending. Detailed response/correctness report and its CSV remain available under Report.

Teachers apply a class-owned attendance rule: present when counted misses / completed eligible checkpoints <= the configured maximum miss percentage, absent above it. Equality is present; comparison uses exact integer counts, not rounded display percentages. Threshold is unset on existing/new sessions until the teacher explicitly applies one. Zero completed eligible checkpoints remains Pending. Only questions closed after the student's joining time contribute; currently open questions are excluded from attendance denominator. Wrong answers count as answers. Teacher-excused misses can optionally be excluded from the miss numerator, with the original miss and excuse recorded separately. Live classes and pending recovery/reason review display Provisional. Attendance is calculated server-side, persists its policy via migration 0005, and is separately exportable to formula-safe CSV by the class owner only.

Verification: 37 MySQL backend tests passed on test_areyouthere (27.557s), including live-join visibility before closed checkpoints, exact threshold boundary, wrong-answer participation, late-join exclusion, excuse policy, role/ownership and export permissions. Strict TypeScript and both production builds passed; extension ZIP regenerated. Two browser tests passed (15.8s): actual teacher MV3 creation/policy/report switching and actual student MV3 -> teacher dashboard join, answer, attendance classification, separate report and attendance CSV. verification/attendance-sheet.png and verification/extension-attendance.png were visually inspected. Normal real-data local services restored with migration 0005. Normal-profile Chrome reload and long-running/sleep behavior were not retested.

User-requested cleanup: inspected and removed exactly two application-db sessions titled Panel hosted class (IDs 2 and 3); no other names or databases were targeted. Before deletion, sessions, memberships, questions, responses and reasons were serialized into an ignored private backup under .runtime/backups/panel-hosted-classes-20261207-183936.json. Accounts were not deleted. The opt-in script scripts/remove_panel_test_classes.py defaults to inspection and only removes these exact titles when explicitly invoked with --remove; it is not part of launch/setup.

## Class-specific join name and student ID/roll · 2026-12-08

Both student join forms (direct code and class directory) now require Student name and Student ID / Roll. Membership stores display_name and student_roll independently of account profile fields. Snapshot member names, teacher tables/details/reason reviews, sheet search, attendance/report sheets and both CSV exports use these class-entered details; member snapshots and exports no longer include account email. Account authentication remains tied to the original user, with one membership per account/class. Rejoin preserves the original joined_at and response history; changing saved class identity through rejoin is rejected. IDs remain strings, preserving leading zeros, and are unique within a class (case-insensitive validation plus MySQL unique constraint).

Migration 0006 retains all existing memberships and adds nullable legacy IDs without inventing names or rolls from profiles. Legacy rows explicitly show Name not provided / ID/Roll not provided. Opening a live/lobby class with missing details prompts the student to complete their saved membership using the existing code; it does not create a new join time. Ended legacy histories are retained as unknown identity rather than backfilled with profile values.

Verification: 40 backend tests passed against test_areyouthere (28.605s), including required identity, profile independence, leading-zero IDs, duplicate-ID rejection, class-specific names, immutable rejoin/original time, legacy placeholders and identity-only formula-safe CSVs. The CSV formula fixture was updated from account first_name to membership display_name because that is now the exported source. Strict TypeScript and both production builds passed; ZIP rebuilt. Actual student MV3 -> teacher-dashboard flow passed (8.9s) using Class Alias Student / 2026-001 while the profile remained QA Student, asserting both sheets show the alias/roll and omit email; attendance-sheet.png was inspected. Actual teacher MV3 -> student dashboard class-directory join/recovery flow passed (27.8s). That older browser test needed to respect the existing recovery guard and use a unique class title to avoid leftover test-directory duplicates. Normal application restored with migration 0006; no real user records were overwritten. Background popup/sleep and normal-profile Chrome reload were not retested for this identity-only change.

## Code-first joining, subtle palette update and class timing · 2026-12-08

Joining now has two UI steps in both direct-code and class-directory forms: validate code with Continue, then show an Enter your class details dialog and finally Join class. The authenticated student-only /api/sessions/resolve/ endpoint checks selected-class matching and elapsed/ended classes, returning only minimal class metadata and whether the account already has saved identity. Resolving or cancelling creates no membership and sends no join notification. Final join still revalidates the code, session state, name, ID and duplicate rules transactionally. Saved complete memberships resume without duplicating rows or changing identity/join time; legacy completion remains available.

Added modest role-scoped colours only: teacher teal-blue/slate and student soft indigo/blue, with matching primary buttons, focus rings, backgrounds and accents. Participation/attendance status colours remain semantic. Layout and workflows are otherwise retained.

Replaced the teacher extension's rounded whole-minute Class ends in text with shared ClassTiming for teacher dashboard/extension and student views. Lobby explains when timing starts, live classes show an hours/minutes/seconds countdown and a local-time Ends at timestamp including timezone, elapsed countdowns show Finishing class until server sync, and ended classes show actual ended_at instead of the still-future scheduled ends_at. No automatic end time is explicitly labelled. Display uses the existing server-clock offset; server scheduling logic is unchanged. Countdown announcements are disabled for screen readers to avoid continuous live-region speech.

Verification: 42 MySQL backend tests passed on test_areyouthere (46.402s), including code validation without membership creation, wrong-class/code/role rejection and saved-identity resume. Strict TypeScript, both production builds and extension ZIP passed. Three actual Edge MV3/dashboard browser tests passed (47.8s): no name/roll controls before Continue, modal details and both join paths, teacher report/attendance identity flow, and lobby/live/early-ended timing states. verification/join-details.png and verification/teacher-timing.png were visually inspected; the latter showed actual local ended time with GMT+6 and no countdown. Normal real-data app restored. Native-profile Chrome reload, device sleep and background popup regressions were not retested for this change.

## Saved class settings and remembered sign-in · 2026-12-08

Added an expanded/collapsible Saved class settings card to teacher dashboard and extension. It reads the authoritative saved room snapshot: class duration, manual/fixed/random delivery, actual configured interval/range, default answer duration, recovery delay/window, repeat-versus-queue plan, prepared/sent counts, start/scheduled-end/actual-end timestamps, next automatic delivery and attendance rule. Times use min/sec and local timezone timestamps; individual-question duration overrides remain visible in the queue. Existing fields were already returned by the backend; no schema change was needed.

Found the dashboard used tab-only sessionStorage for its authentication token. Added Keep me signed in on this browser (default selected) to dashboard authentication: enabled stores only the token in localStorage, disabled uses sessionStorage; sign-out and authentication expiry clear both. The extension keeps using chrome.storage.local for its existing token persistence. Raw passwords are never stored by application code. Seven-day server token expiry/revocation is unchanged. Remember the last successfully used role to avoid repeatedly selecting Teacher/Student. Login and registration requests omit any old Authorization token so stale credentials cannot block a fresh sign-in. Updated username/current-password/new-password autocomplete hints and stable form/input identifiers following official Chrome/web.dev guidance. Native Chrome password-save UI is controlled by the browser, not claimed as forced or verified.

Verification: strict TypeScript, dashboard/extension production builds and ZIP packaging passed. Two browser checks passed (10.9s): actual Edge MV3 saved-settings summary persists across reload, and dashboard remembered login survives closing/reopening its tab, sign-out clears stored authentication, opt-out keeps the token tab-only, and no raw password is in application localStorage. verification/saved-class-settings.png was visually inspected. All 42 backend tests passed on test_areyouthere (29.739s), retaining expiry, permissions, attendance and deadline coverage. Normal local services restored. A real browser-process restart, private-profile storage policies and native Chrome password-manager save/autofill prompts were not tested; app new-tab persistence was tested. Tests used disposable accounts only.

References: https://developer.chrome.com/docs/modern-web-guidance/guides/forms/autofill-sign-in-form and https://support.google.com/chrome/answer/95606 .
