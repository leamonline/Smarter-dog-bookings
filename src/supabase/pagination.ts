/**
 * Paginated PostgREST read helper.
 *
 * PostgREST caps unpaginated responses at 1,000 rows (`db-max-rows`). Any
 * analytics or reporting feed that spans months can quietly cross 1,000 rows,
 * so unbounded queries must walk `.range(from, to)` until a short page lands.
 */
export interface PostgrestPageResult<T> {
  data: T[] | null;
  error: { message: string } | null;
}

export async function fetchAllPostgrestPages<T>(
  buildQuery: (from: number, to: number) => PromiseLike<PostgrestPageResult<T>>,
  opts: { pageSize?: number; signal?: AbortSignal; maxPages?: number } = {},
): Promise<{ data: T[]; error: { message: string } | null }> {
  const pageSize = opts.pageSize ?? 1000;
  const maxPages = opts.maxPages ?? 50;
  const all: T[] = [];

  for (let page = 0; page < maxPages; page++) {
    if (opts.signal?.aborted) {
      return { data: all, error: null };
    }
    const from = page * pageSize;
    const to = from + pageSize - 1;
    const { data, error } = await buildQuery(from, to);
    if (error) {
      return { data: all, error };
    }
    const rows = data ?? [];
    all.push(...rows);
    if (rows.length < pageSize) {
      break;
    }
  }

  return { data: all, error: null };
}
