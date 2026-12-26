type Page = { data: { items: any[], next: string | null } };
type FetchPage = (url: string) => Promise<Page>;

// Share only simultaneous reads in the same session. Never cache stock after completion.
let pending: { session: string | null, promise: Promise<any[]> } | undefined;

export function inventoryHistory(session: string | null, fetchPage: FetchPage) {
  if (pending && pending.session === session) return pending.promise;
  const promise = load(fetchPage).finally(() => {
    if (pending?.promise === promise) pending = undefined;
  });
  pending = { session, promise };
  return promise;
}

async function load(fetchPage: FetchPage) {
  const rows: any[] = [];
  const seen = new Set<string>();
  let url = '/admin/stock-movements';
  while (!seen.has(url)) {
    seen.add(url);
    let page: Page;
    try {
      page = await fetchPage(url);
    } catch (error) {
      // apiClient already retries network failures and gateway errors.
      if (![408, 500].includes(error?.statusCode)) throw error;
      await new Promise(resolve => setTimeout(resolve, 600));
      page = await fetchPage(url);
    }
    if (!Array.isArray(page?.data?.items)) throw new Error('Invalid stock movement page');
    rows.push(...page.data.items);
    const next = page.data.next;
    if (next == null) return rows;
    if (!/^[1-9]\d{0,19}$/.test(next)) throw new Error('Invalid stock movement cursor');
    url = '/admin/stock-movements?before=' + next;
  }
  throw new Error('Repeated stock movement cursor');
}
