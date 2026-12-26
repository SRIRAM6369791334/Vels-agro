# Admin data verification

Use a disposable authenticated session. Check each case at 1366×820 and 390×844, light and dark. No production writes.

|Case|Role / viewport|Entry|Fixture|Actions|Expected result|Cleanup|
|---|---|---|---|---|---|---|
|A|Admin / both|Dashboard and Analytics tabs|Known product, order, stock change|Open directly, change range, reload|Only API totals and recorded history, consistent after reload|Close context|
|B|Admin / both|Orders list, board, payments, shipments, returns|Two pages, duplicate SKU|Search missing then existing order, clear, open details and back|No fixture rows, delivery included once, no writes|Close context|
|C|Admin / both|Reviews, ratings, feedback, promotions, banners|Pending review and empty responses|Filter, cancel dialogs, reload|Server records only, no invented ratings or discounts|Close context|
|D|Admin / both|Products, categories, customers, partners|Empty and populated responses|Open each tab, clear filters, reload|No local placeholder customers or stock|Close context|
|E|Admin / both|Warehouses, purchasing, help, settings|Fresh profile|Open tabs and cancel edits|No sample operations or billing records|Close context|
|F|Limited role / both|Each data source|Denied or unavailable response|Navigate, retry, sign out|No stale records from other sessions or demonstration fallback|Close context|
