# Test data and releases

Use when checking persistence directly, preparing test data, or when a feature changes storage, schema, or deployment order.

## Prepare isolated fixtures

- Confirm which app, database, storage directory, and outbound integrations the local or approved test instance actually uses. Use test-only accounts, images and addresses. Keep separate browser sessions for guest, buyer A, buyer B and admin when the distinction matters.
- Use visibly distinct records and assets with a known baseline. Same-named files with distinct bytes, two item types with the same numeric ID, or two orders with different proofs can expose misleading success.
- Capture the exact test IDs and before/after values. Derive cleanup from those IDs or disposable fixtures. Preserve shared baseline rows, older records and files referenced by another object. Use a reversible cleanup path when files must be kept for recovery.
- Seed only what is needed for the setup. Use the ordinary user action for the event under test. State if an entry point was unavailable or the network, payment provider, or mailer was mocked.
- Check whether logs, URLs, screenshots or exports contain credentials, addresses, payment proofs or other private data before sharing them.

## Verify deployment impact when relevant

- Identify which apps, workers and views consume the schema or assets. Order the compatible schema and app updates as needed. Consider the behavior of rows made by earlier releases, omitted fields, historical prices and currencies, and asset paths still stored in old records.
- Verify the migration on an authorized local copy, including existing rows and the expected rerun behavior where supported. Record expected schema changes and any backfill, row mutation or lock implications. Keep local test data separate from migration and release content.
- Use an explicit release manifest for manual uploads when app folders contain runtime assets. Ignore rules affect Git discovery. A broadly copied directory or old ZIP can still contain QA PNGs, receipts, local database copies, credentials or generated caches. Review already-tracked runtime files separately.
- Keep required source assets, such as original fonts or fallback images, available. Generated PDF font caches may point at machine-specific absolute paths. Confirm shared storage readers and writers resolve the same intended files and retain access to legacy assets.
- Verify the release only in the authorized environment. A smoke check can use previously existing records or inspect read-only screens where creating orders, sending email, or charging money is outside scope.

Castbull evidence included local QA image uploads under web roots, live paths differing from Windows local paths, and a PDF font registry generated from original fonts. Three nullable columns supported order notes, stock-debit records and internal notes without backfilling existing business rows. These illustrate release checks. Use the current project's schema and storage contracts.
