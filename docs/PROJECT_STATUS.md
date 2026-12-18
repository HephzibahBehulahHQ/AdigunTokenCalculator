# Project status — AdigunTokenCalculator

## Native hydraulic extraction — current, 6 December 2026

- Branch `codex/native-engineering-extraction`, base main `379942c`. Two missing deterministic relationships: hydrostatic gauge pressure and full circular pipe mean velocity/area. Consolidated area and velocity in one form; no duplicate inverse-tool counts. Existing interface, accounts and saved projects unchanged. Total204 native entries.
- Thirteen focused checks passed, including original/new SI reference/scaling/domain and four-locale native-browser flows at1440px/390px with no external requests/page errors/overflow. Full local suite:461 passed,17 skipped,0 failed (skips require managed Chromium or optional Supabase); changed browser checks ran explicitly using system Chromium. Production build passed. Built-artifact acceptance running; exact-head CI and live deployment pending. Public checkpoint `c0e7480f938cc2604524348d1453479dbeb40aa5` verified via GitHub connector. Final PR is the durable synchronization/release receipt. No Admin legacy source deleted; remaining HVAC/thermal/mechanics/conversion candidates require semantic review.
- Next: complete browser and release gates, merge through normal CI and verify the sole Cloudflare publisher and metadata notifier. Human translation review NOT TESTED.

Earlier entries are historical checkpoints.

## Hydraulic calculators — review candidate, 6 December 2026

- Dedicated branch `codex/native-hydraulic-calculators`, based on main `53da2df09382137b5003654ae7329c202a403fbf`. Current native registry review found no Reynolds/Darcy model; related pump-energy utilities do not calculate these relationships.
- Added two pure SI forms through the existing Pumps, water & irrigation group, preserving the approved interface and all legacy links. The directory now contains202 calculators. No Admin runtime, dataset, API, authentication dependency, AI service or new package is introduced.
- Eight focused engine/native-adapter tests passed: independent physical scaling, reference values, zero limits, invalid/non-finite/negative/zero-denominator/overflow cases and four-locale labels/results. Native browser acceptance passed in EN/DE/YO/PCM at1440px and390px: correct head loss in metres and dimensionless Reynolds result, zero/invalid inputs, keyboard discovery, no page overflow/errors or external requests. Production build passed. Full local suite on code candidate40f0afb: **490 passed,0 failed,7 skipped**. Skips require the Playwright-managed browser or optional local Supabase service; no browser was downloaded or provider contacted for this task. Changed hydraulic browser acceptance ran with system Chromium and passed. The first CI passed npm tests/build but exposed an obsolete200-tool release-verifier assertion. Updated it to202 without changing its artifact/privacy/track checks and added hydraulic fixtures to its actual calculation loop. Exact local built-artifact verification passed all202/202 tools, both token encodings, four-locale/mobile/keyboard/offline/privacy flows in34s;173 focused fixture/engine tests passed. Fresh exact-head CI remains pending. No merge or deployment performed. Human translation review remains unverified.
- Next: submit the scoped PR, verify required exact-head CI, then await review before merge/publication. No Admin legacy link or function was removed; native model ownership does not establish legacy UI/drop-in parity.

Earlier entries below are preserved historical checkpoints, not the current branch or acceptance state.

## Cross-site template work — 24 November 2026

- Current local branch: `codex/token-calculator-adigun-bot`, based on verified `origin/main` at `f95080745af3fb8bb05d7073371ca5fc7eb70e60`.
- Added a floating Adigun BOT for TokenCalculator with EN/DE/Yoruba/Nigerian Pidgin UI; the selected app language is followed. The backend sends a product-scoped request to the Cloudflare Workers AI binding only after the visitor checks explicit consent and types a message. It does not send calculator state, account data, files or saved work. It fails closed without the AI/rate-limit bindings and applies same-origin, body/message-size, role and IP-rate bounds.
- Added the approved compact company footer links after reading the current AdigunSPs `src/brand.js`: company website and its Facebook, X, Instagram, TikTok and LinkedIn destinations. Added a small localized Help & docs dialog. Corrected the privacy wording in all four interface locales and `PRIVACY.md` so that the optional AI chat is disclosed accurately.
- `node --test tests/product-bot.test.mjs tests/product-bot-browser.test.mjs`: **5 passed** using installed system Chrome. Browser acceptance verified explicit consent, only typed chat payload, German language synchronization, help dialog and 375px layout. `npm run build` passed. `npm test`: **277 passed, 12 skipped, 0 failed**; skipped checks depend on the missing Playwright-managed browser. `wrangler.toml` parsed successfully with Python `tomllib`; `git diff --check` passed.
- No worker was deployed, no Cloudflare model request was sent, and no Supabase, secret, account, domain or production setting was changed. Live AI availability/cost depends on the hosting account and is **NOT TESTED**. Existing product account UI remains behind its existing `VITE_PRODUCT_ACCOUNTS` preview flag; it was not enabled in production.
- The app's OTP worker calls shared Supabase Auth and does not select a product-specific email template. Product-named OTP delivery still needs an authenticated custom send-email hook/provider or equivalent verified shared-project configuration. Do not claim this checkpoint fixes OTP branding, account readiness or all-site adoption.
- This is still an uncommitted local feature branch; no PR, merge or deployment has been made.

### Next bounded action

Review the diff, commit and push this scoped branch, then let its CI verify the exact candidate. Continue the cross-repository audit afterward; full template adoption remains open.

## Master-prompt completion

- Scope: all original 18 calculators, the 20-tool addendum and shared implementation/documentation requirements in [MASTER_PROMPT.md](../MASTER_PROMPT.md). The owner-authorized electrical-load tool is preserved, bringing the application to 39 tools.
- Implementation: the full requirement audit's identified technical gaps are implemented. [SPEC_COMPLIANCE.md](SPEC_COMPLIANCE.md) maps each requirement to code, tests and deliberate scope limits. Source coverage and release verification are separate gates.
- Current continuation: [PR #21](https://github.com/HephzibahBehulahHQ/AdigunTokenCalculator/pull/21), branch `codex/final-release-verification`. The final bounded review found one remaining form defect: a valid 100% forward discount was blocked. The fix accepts the full forward range, preserves the reverse-mode exclusion of 100%, and associates that error with the discount input. The PR is the authoritative receipt for the exact candidate, Chromium/build outcome, merged revision, Pages deployment and live asset/behavior checks. A local pass with skipped browser checks does not establish full verification.
- Release rule: merge under the owner's standing authorization only after the exact candidate passes the full gate. Pages independently requires Chromium, tests and build before publication. Verify the actual deployed revision; do not infer publication from a passing pull-request test.
- Automated live gate: CI tests `scripts/verify-deployment.mjs` against the production preview. After deployment, Pages downloads the same run's artifact and verifies live file hashes, all 39 synthetic tool workflows, both encodings, four-language navigation, narrow reflow and browser/privacy checks. The linked PR records whether those gates actually passed for this release.
- Human/owner work remains: assistive-technology/accessibility and target-browser review; fluent-speaker review of German, Yoruba and Nigerian Pidgin, including sensitive explanatory content; the owner's project-wide licence choice. Manual and source/content review notes remain explicit in [TEST_PLAN.md](TEST_PLAN.md) and [SOURCES.md](../SOURCES.md).
- Baseline verification: PRs #19 and #20 are merged. Main `fd18435830026893ec23d0346a24d13f756660ea` passed [CI](https://github.com/HephzibahBehulahHQ/AdigunTokenCalculator/actions/runs/42056196041) with 313 tests and no failures/skips. The [Pages run](https://github.com/HephzibahBehulahHQ/AdigunTokenCalculator/actions/runs/42056196046) built successfully and confirmed Actions as the publishing source, but its first two deployment attempts timed out. PR #21 supersedes this baseline for current release verification.
- Previous verified deployment: main `1ea5f1ad3519c32e609087725087a1d2a7d226bc`, [PR #18](https://github.com/HephzibahBehulahHQ/AdigunTokenCalculator/pull/18). Its 242 passing tests and deployment receipts verify that earlier tip-rounding release only; a reachable older site does not establish publication of the new release.

## Historical records

Earlier checkpoints are preserved in [PROJECT_HISTORY.md](archive/PROJECT_HISTORY.md). They are historical snapshots and do not override later release receipts.

## Product-specific local copilot — 5 December 2026

- Branch `codex/public-product-onboarding` includes explicit publication metadata and a local calculator copilot. The local copilot opens actual registered tools, runs the existing calculator/tokenizer forms, and reads actual rendered results. It does not replace the calculator engines, evaluate code, operate accounts or send local calculator commands/results to the online chat.
- Supported examples: `calculate 12 / 3`, `convert 25 C to F`, `statistics 1, 2, 3`, `count tokens hello world`, `open token`, `read this result`. Structured calculations accept a real calculator key and its actual field names; unknown fields fail before changes are applied.
- The optional existing Workers AI chat remains separate and consent-based. Online inference and production deployment of this increment remain pending.
- Validation before the final committed browser regression: full Node suite 441 passed, 15 browser-dependent checks skipped, zero failed; production build passed. System Chromium and WebKit verified native calculation, tokenization, current-result reads, 390px layout and zero `/api/bot` requests for local tasks. Live cloud AI was not used for those checks.


## Single production publisher

The Pages verifier was checking its bundle against a Cloudflare-served domain and failed on a missing hashed JavaScript file. The proposed release change retires that conflicting Pages publisher and automatically triggers the existing Cloudflare publisher after successful main CI. Exact source, current-main, fork/event and successful-CI guards run before building and again before publication. Four focused guard regressions pass. Full CI, merge and live verification for this workflow increment remain pending. The existing lockfile maintenance job is intentionally skipped on main.

## Clean cinematic landing candidate — 18 December 2026

- Preserves the existing Calculator Studio, local engines, account/trial guards, optional BOT and both native films. The verified native directory contains292 tools; README's former291 count was corrected.
- New full-screen real typing cinema is local Pexels-licensed720p footage, with three selectable original abstract animations and compact on-demand Explore/Films/Customize/info/search controls. Abstract scenes are not inference or physical simulation. Four-language native pressure and actual tokenizer workflows remain.
- Core browser/account25 checks, focused4-viewport cinematic/native test and67 targeted model checks passed. The wider native/model selection passed739 checks with the pre-existing local-Supabase delivery check skipped because its service is unavailable; this is not account/OTP certification.
- A broader local browser run exceeded existing120/180-second budgets under contention. An observed native-header SVG overflow was fixed and direct320px native geometry rechecked; no assertions or test budgets were removed or widened. Exact PR CI is the required complete gate before merge.
- Owner-private interactive preview was deployed and checked remotely at1440/390/320: four locales, real pressure result, moving silent typing film and native token result. This static preview does not certify production accounts, offline readiness or pending13 acceptance gates.
- No account/provider/domain configuration or paid service was changed. Actual production verification and exact merged/published source must be recorded after successful CI and the existing publisher.

- Bounded dependency correction: Vite6.4.5 dev-server advisory GHSA-p4f5-76q4-ffq7 was present on baseline. Pin6.4.6 fixes that development-server issue; no production-RCE claim, audit-force, unrelated upgrade, auth or provider change. Exact audit/build/CI receipts follow the patched candidate.

- First exact CI candidate ran845 checks:841 passed, three failed and the existing local-Supabase check skipped. Failures were the explicit offline asset list missing the four new cinema files and two tests using pre-redesign entry controls. The exact asset/hash expectation and actual Info/Customize/native-Studio entry paths were corrected; privacy, typed payload, thermal signs, locale and geometry assertions remain. Focused corrected checks passed. Required complete CI must be green on the final head.
- Actual offline readiness and Retry/update controls remain the original live component, shown in Info on the clean landing and restored to the native footer when Info closes. The production verifier opens Info before waiting for the unchanged visible ready state; this does not start a Studio trial. Open BOT panels are clamped within320px/phone/landscape viewports without changing Studio layout or BOT consent behavior.

- The grouped dialog regression passes across all four locales: Explore, Films, Customize and Info open/close via button, Escape and backdrop, with focus restored to the actual opener. Real gallery playback stops on close; the chosen background resumes only when manual pause/reduced-motion settings permit. The original BOT consent, typed payload and locale assertions also pass. No additional variants or features were added during this focused walk.
