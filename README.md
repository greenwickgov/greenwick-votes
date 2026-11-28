# Greenwick Votes

Personal election tracking desk hosted on GitHub Pages.

## Open

https://greenwickgov.github.io/greenwick-votes/

Choose a passphrase of at least 12 characters on your first visit. Record your own election results by selecting a map district or using the seat table. Records are encrypted on your device; nobody visiting the URL receives them. The static application and initial reference register are public. This is an encrypted local workspace, not an owner-authenticated server or a cloud database. Other visitors can create their own separate empty workspaces.

**Back up your work:** use Export backup after recording counts. Keep the passphrase separately. There is no password recovery. Clearing browser storage removes the local copy. To move devices, restore the encrypted backup and enter its passphrase. No automatic cross-device sync is configured. Plain CSV and boundary exports are unencrypted downloads under your control; encrypted backups include all workspace data.

## Chambers

| Chamber | Seats | Majority |
| --- | ---: | ---: |
| Federal | 43 | 22 |
| Northwell | 33 | 17 |
| Westmarch | 28 | 15 |
| Eldermoor | 41 | 21 |

These are four separate chambers, not 145 federal seats.

## Tracking

- Multiple independent election counts and an archive; no random or simulated vote data.
- Cumulative candidate first-preference totals, party affiliation, enrolled voters, counted ballots, informal votes, notes and count source.
- Separate final two-candidate preference count. Leads can differ from first preferences once a final count is entered.
- Declared winners are entered explicitly with a source. A leading party does not receive a declared seat. An uncounted seat, zero-vote count or a tied lead remains undecided. Final-count ties cannot be declared.
- Seat search, status filters, close contests, CSV exports and party colours.
- Interactive polygon map with zoom, pan, keyboard seat activation and historical-reference mode.
- Names can be changed in the seat editor. GeoJSON-compatible polygon imports replace boundaries for a selected chamber; exact seat IDs and chamber totals are required. Use the export as a template. The built-in map uses image coordinates, not longitude/latitude; consistent external coordinates are fitted automatically without a basemap.
- Each saved count revision is retained inside the encrypted backup history. It is a local revision record, not a tamper-proof audit log.

## Source register and map limitations

The Google Sites [House and Members page](https://sites.google.com/view/greenwick-/democracy/the-senate/house-and-members) embeds Flourish visualisation **24965369**. On 28 November 2026 it contained **42** named electorate records. Those names and historical member/party/region columns are included as reference data. They do not establish current incumbency or any election outcome. Seat 43 is explicitly unassigned. No electorate boundary file was published in that source.

The Parliament repository's [national map](https://github.com/greenwickgov/greenwick-parliament/blob/main/assets/img/greenwick-map.png) supplies the outline reference. The coastline and state borders are approximate manual traces. All built-in electorate polygons are **provisional generated divisions**; their placement is not authoritative. No official state register matching Northwell 33, Westmarch 28 and Eldermoor 41 was available in the supplied page, so the state registers use numbered placeholders. Replace names and geometry with approved records before using the map as a geographic authority. Imported geometry is labelled user-supplied, not official.

## Encryption

Web Crypto AES-256-GCM with a random 96-bit nonce per save, a random 128-bit salt per workspace and PBKDF2-HMAC-SHA256 (600,000 iterations). Only ciphertext is stored in localStorage. The passphrase and key are not stored or sent to GitHub. Locking reloads the page to clear the decrypted document and application state. The workspace locks after 15 minutes without keyboard or pointer activity. HTTPS is required (localhost works for development). This protects stored records, not an already unlocked browser, a compromised device, malicious browser extensions or a compromised app deployment. GitHub administrators who can replace the code control future application versions.

## Develop and verify

No dependencies or build step. Serve this folder over HTTP on localhost, or HTTPS elsewhere. Node 22+:

```
npm run check
npm test
```

Tests cover chamber sizes, empty workspaces, declarations vs leads, ties, vote validation, preference counts, encrypted roundtrip, incorrect passwords and ciphertext tampering. Browser QA verified count entry, saved persistence after locking/unlocking, all four seat totals and majority thresholds. No test results are shipped in the site.

GitHub Pages serves the main branch root. `.nojekyll` disables Jekyll processing. No database credentials, API tokens or passphrases are needed in the repository.
