# Admin publishing, media and design state

Use for a Dashboard edit consumed by a storefront, settings changes, uploaded assets, product configuration, or an editor whose state can be reopened.

## Publish and reconcile across surfaces

1. Create a distinctive fixture through the approved Dashboard flow. Verify the saved identity and status after a fresh read. If the site has explicit publication rules, check hidden before publication, visible after publication, and unavailable after archive.
2. On the storefront, confirm exactly one matching record by stable ID or SKU, then verify its image, price and options. Check the surfaces relevant to the project, such as home section, listing, search, picker, detail, Cart or public feed. When absence is unexpected, trace publish flags, filters, permissions, pagination and caches, then check URL and asset origin separately.
3. Edit one field and verify siblings and unrelated records. Include two items with the same title or overlapping IDs when that can confuse lookup. Check stale open picker, stale Cart and an old bookmark when a previously published item becomes unavailable.
4. For valid recoverable changes, refresh the affected options while preserving usable work. Revalidate active item, selected options and legitimate quantities at the server's write or checkout boundary.

## Files, variants and settings

| Case | Build and verify |
|---|---|
| Upload is accepted but broken on the next screen | Follow each intended reader to the actual file. Verify that it decodes with expected dimensions or bytes, comes from the right environment and resolves for the intended role. Check a missing legacy file renders the specified fallback. |
| Two uploads happen in the same second | Use distinguishable files with equal filenames or timing and independent requests. Use collision-safe storage keys. Verify each record and every relevant preview uses its own file. |
| Replace or delete shared media | Inspect ownership or references before removing the old file. Replace a copy's image and reopen its source and neighbor. Cancel selection and check the existing file remains. Test a failed upload followed by a corrected one. |
| Invalid or retired configurations | Test min greater than max, negative numbers, allowed precision, blank values, and normalization or duplicate options. Apply zero-as-unlimited only when specified. Compare persisted before/after and an unrelated setting. Try removed size/colour from a stale picker and choose a valid option through the ordinary UI. |
| Banner and contact settings | Verify actual click destinations from a fresh public page, including nested routes. Confirm changing one setting preserves others. Check invalid or disabled CTA and missing image behavior, declined Delete, and the ordinary approval of Delete. |

## Design editor and downloads

- Decide which representation owns editable state. Verify canvas objects, positions, dimensions, text, variant, title, and preview URLs after save and fresh reopen through the normal entry. Use visibly different Front and Back layers. Edit one side and confirm the other survives. Compare generated previews as well as editable state.
- Check zero offsets and supported boundary values. Switch between a configured and unconfigured product to catch leaked placement defaults. Distinguish unsaved edits from persisted drafts and test the documented behavior on refresh or cancel.
- Test valid image types and the size limit on both sides of its boundary when applicable. Try names with spaces or Unicode, a corrupt file, cancellation, and a valid replacement. Keep prior artwork or draft when a new upload fails.
- Open generated files. For a PDF verify expected text, variants, amount and actual pages. For a ZIP inspect entries and verify expected artwork bytes. An HTML error saved with a document extension is a failed download.

## Castbull examples

- D5.2/X01 saved product with wrong image origin, X05/BUG-045 same-second filename collision, D6.7/BUG-062 copied item replacement broke the original, D2.1/BUG-013 missing banner fallback.
- D16.7/BUG-064 range 4–2 rejected without overwriting old data and 2–4 persisted; X18/BUG-061 and BUG-095 stale colour recovery with artwork preserved.
- W6.12/W6.17/BUG-072 stored previews with missing editable state, X19/BUG-059 zero offset and side geometry, D8.2/D8.7/BUG-024 document content. The examples include historical defects and later retests. Verify the equivalent behavior in the current application.
