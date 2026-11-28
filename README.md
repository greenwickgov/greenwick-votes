# Greenwick Votes

GitHub Pages election desk with a private encrypted count workspace, a separate simulator and a public read-only results page.

- **Private desk:** https://greenwickgov.github.io/greenwick-votes/
- **Public results:** https://greenwickgov.github.io/greenwick-votes/results.html

## Count workflow

1. Create or unlock the private workspace with your own passphrase (minimum 12 characters). Existing version 1 workspaces and backups remain compatible.
2. In Settings, set the election title/date and party names, codes, colours, leaders and optional coalition groups. Party configuration belongs to the selected election, so another election's setup does not overwrite it.
3. Choose a chamber and electorate in the quick-entry control, or select it on the map. Add a configured party to that seat, then drag its vote slider or type an exact cumulative total. A party label can be used until the candidate name is known. Counted ballots automatically total formal plus informal votes unless you switch that option off. The polling-centre slider records centres reported against the total configured for the seat. Record final two-candidate totals separately if available. Click **Declare winner** on the chosen tally to select and save the declaration immediately. An **Operator declaration** reference is recorded if you leave the optional reference blank. Existing final-preference checks still reject a contradictory or tied declared outcome. Use **Reopen count** to withdraw a declaration with its revision history retained. **Save & next seat** records the count and opens the following electorate.
4. Election title/date and the electorate name lock after real count entry or publishing. Parties remain editable in Settings throughout counting. To correct setup explicitly, use **Settings → Unlock election setup**. Candidate party assignments remain part of count entry. Majority lines always use the fixed chamber size and cannot be dragged or overridden.
5. The private preview uses the same layout as the public page. It includes party cards, striped leads vs solid declared seats, primary/2CP map modes, electorate details, a race carousel, count history, popular vote, followed races and close contests.
6. Choose **Publish results** when the recorded count is ready to share. The public page receives only published snapshots. Simulations and draft changes do not appear there.

| Chamber | Seats | Fixed majority |
| --- | ---: | ---: |
| Federal | 43 | 22 |
| Northwell | 33 | 17 |
| Westmarch | 28 | 15 |
| Eldermoor | 41 | 21 |

The chambers are separate. No fictitious votes, leaders, polling percentages or official electorate boundaries are prefilled.

## Publishing through GitHub

The public site is static and has no write API, editing form, simulator or access to your private workspace data. Published snapshots are stored in `data/results.json`, in the public repository. Data in a public commit, including earlier revisions, is public and cannot be made secret by changing the visible page later.

Use the publishing dialog's preflight summary and consent checkbox. Publishing requires a **fine-grained GitHub personal access token** belonging to **greenwickgov**, restricted to **greenwick-votes**, with **Contents: read and write**. Enter it in the private desk only. The app verifies the authenticated account, reads the current file SHA, merges the selected election into the public archive and writes with that SHA. Conflicting concurrent publications fail instead of being silently overwritten. It does not force-push a branch. Branch protection may require another publishing method.

The token goes only to `api.github.com` using an Authorization header. It is cleared after the attempt and is never placed in localStorage, the encrypted backup, a URL or the published file. It is not required for viewing results. There is no embedded owner credential and no claim that a client-side hidden button protects a public database.

For token-free manual publishing, use **Export public JSON instead**, then upload the downloaded `results.json` to the repository's `data/results.json`. This creates the same public data feed; do not upload your encrypted workspace as results. Preserve other published elections when replacing the file; the export merges the site version currently available to the browser, so refresh it before concurrent manual updates.

Only the selected election is published, for all four chambers. The snapshot allowlist includes election title/date, party display metadata, electorate names/geometries, candidate names/parties/totals, declared status, optional final 2CP counts, counted ballots, enrolled totals, informal votes, polling-centre counts, timestamps and aggregate count-history points. **Private notes, source references, the vault, passphrase, token, other drafts and simulation parameters are excluded.** Tests enforce the separation. The publisher refuses a simulation object.

Public readers check the raw repository feed every 10 seconds while the tab is visible. The displayed **last publication** and **last result update** reflect the data, not a refresh timer. GitHub's caches and site deployment can delay visibility; this is not a guaranteed ten-second delivery service. When refresh fails, the page retains the last successfully loaded publication and reports the failure. No actual user results were available to publish during development, so the initial catalog is empty.

### Count and reporting definitions

- Declared means explicitly entered as won by the operator. Leading is a unique lead in entered totals and never becomes a declared seat automatically. The seat bar includes both with separate visual patterns.
- Primary vote is the entered first-preference count. 2CP is the entered final two-candidate count; the app does not estimate preference transfers or invent a 2PP total.
- When every seat has a configured polling-centre total, overall progress uses reported centres divided by total centres. Otherwise it shows **seats with a count**, explicitly not ballots counted. Partial polling-centre configuration is not presented as complete chamber reporting.
- Lead strength is the vote-share difference between the two leaders in percentage points, not a modeled swing or a declaration.
- Graphs use actual saved count revisions. No historical comparison is fabricated when earlier election data is absent.

## Simulator

The private Simulator tab has per-party swing sliders, uncertainty, 100–2,000 Monte Carlo runs, a deterministic random seed, optional fixed declared seats, mean seat totals, 90% simulation ranges, majority frequencies, a simulated district map, private saved scenarios and JSON export.

The baseline uses the selected election's entered first-preference shares. Missing seats remain unmodelled by default. **Fill missing seats with illustrative data** explicitly generates a test baseline and labels the number of synthetic seats. This is not polling, an official count or a calibrated prediction.

For each simulated seat, the model adds party swing in percentage points and correlated national/local normal noise to primary shares, clamps negative values to zero and awards the seat to the unique highest adjusted primary share. Ties remain undecided. A normalisation would not change the plurality winner. It models neither preferential transfers nor turnout. Declared seats can be held fixed. Frequencies describe these inputs and assumptions, not independently calibrated real-world win probabilities. Saved scenarios retain parameters, recalculated against the selected election's current count; they never mutate recorded results or enter the public catalog.

## Privacy and backups

Private records, per-election party settings, revision history and saved scenarios are encrypted in this browser. Use **Export backup** regularly; keep the passphrase separately. No automatic cloud sync or password recovery is configured. Clearing browser storage removes the local copy. To move devices, restore the encrypted backup with the same passphrase. CSV, boundary and simulation exports are unencrypted files; encrypted workspace backups contain all private records.

Encryption uses Web Crypto AES-256-GCM, a fresh random 96-bit nonce per save, a random 128-bit salt per workspace and PBKDF2-HMAC-SHA256 with 600,000 iterations. Passphrases and keys are not persisted or sent to GitHub. Locking reloads the page to remove the decrypted document/application state; idle timeout is 15 minutes. HTTPS is required (localhost also works). Protection does not extend to an unlocked browser, compromised device, malicious extensions or code replaced by a repository administrator.

The app code and initial reference register are public. Other visitors can create their own separate empty local workspace, but cannot read your local records or publish to your repository without GitHub write authority. The public page deliberately does not read the private encrypted vault.

## Register and map limitations

The [House and Members page](https://sites.google.com/view/greenwick-/democracy/the-senate/house-and-members) embeds Flourish visualisation **24965369**. On 28 November 2026 it supplied **42 named electorate records**, retained as historical reference rather than current incumbency or outcomes. Federal seat 43 is unassigned. No official electorate boundary file or matching state registers were present in that source. State districts therefore retain numbered placeholder names until supplied.

The [Parliament national map](https://github.com/greenwickgov/greenwick-parliament/blob/main/assets/img/greenwick-map.png) supplied the coastline reference. The outline and state lines are approximate manual traces. All built-in electorate polygons and district placement are **provisional**, including in simulations and public views. Replace names and geometry with approved records before treating the map as an authority.

Import a GeoJSON FeatureCollection with exactly the selected chamber's seat count, unique existing `properties.id` values and valid Polygon/MultiPolygon geometry. Use the boundary export as a template. Built-in coordinates are image coordinates, not WGS84; external consistent planar coordinates are fitted without a geographic basemap. Imported boundaries are labelled user-supplied, not official.

## Development and validation

Buildless browser ES modules; no dependencies. Serve this folder on localhost for development or HTTPS in production. Node 22+:

```
npm run check
npm test
```

Automated checks cover counting, ties, invalid totals, encryption and tampering, exact seat totals, immutable published majority lines, per-election party migration, private-field filtering, publication archive merging, mocked authenticated GitHub writes, wrong-account rejection, incomplete polling-centre reporting, reproducible simulations, missing baselines and isolation from recorded counts. The authenticated write path is tested with mocked GitHub responses, not an end-to-end write using an owner's token.

Browser QA covers migration/unlock of an existing workspace, private/public rendering, maps and candidate details, primary/2CP switching, followed races, editable Settings parties and election-title setup locks, polling-centre entry, simulation runs and private scenario saves, and the publication preflight. Non-empty public sample counts were confined to the local QA fixture and were not committed or published.

GitHub Pages serves the main branch root. `.nojekyll` disables Jekyll. Static public data lives in `data/results.json`; do not ship local test fixtures into that file.

### Reporting update

The Settings party form is always available, including for elections already being counted. Parties are scoped to the selected election. Adding one does not alter existing votes and does not add a zero-vote candidate to every seat; use its party button in each relevant seat. Sliders record integer vote totals and never generate counts or declarations automatically. The public page still receives only explicit publications.
