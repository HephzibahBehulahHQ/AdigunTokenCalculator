import {createHash} from 'node:crypto';

// Release-test diagnostics only. Observe verified public assets; never account
// requests, query strings, response headers, cookies or application/user data.
export function offlineNetworkDiagnostics(origin, expectedAssets) {
  const rows = [], pending = new Set(), counts = new Map();
  let enabled = true;
  function pathFor(request) {
    if (!enabled || request.method() !== 'GET') return null;
    try {
      const url = new URL(request.url());
      return url.origin === origin && !url.search && !url.hash
        && expectedAssets.has(url.pathname) ? url.pathname : null;
    } catch { return null; }
  }
  function begin(path, data) {
    if (!path || rows.length >= 48 || (counts.get(path) || 0) >= 3) return null;
    counts.set(path, (counts.get(path) || 0) + 1);
    const row = {path, ...data};
    rows.push(row);
    return row;
  }
  function response(response) {
    const request = response.request(), path = pathFor(request);
    const row = begin(path, {
      status: response.status(), fromServiceWorker: response.fromServiceWorker(),
      serviceWorkerOwned: Boolean(request.serviceWorker?.())
    });
    if (!row) return;
    const task = (async () => {
      try {
        const bytes = await response.body();
        row.bytes = bytes.length;
        row.shaMatches = createHash('sha256').update(bytes).digest('hex') === expectedAssets.get(path);
      } catch { row.bodyReadable = false; }
    })();
    pending.add(task);
    void task.finally(() => pending.delete(task));
  }
  function requestFailed(request) {
    const reason = request.failure()?.errorText || '';
    begin(pathFor(request), {networkError: /^net::ERR_[A-Z_]+$/.test(reason) ? reason : 'network failure'});
  }
  async function snapshot() {
    let timer;
    await Promise.race([Promise.all([...pending]), new Promise(resolve => {timer = setTimeout(resolve, 1000);})]);
    clearTimeout(timer);
    return rows.map(row => ({...row}));
  }
  return {response, requestFailed, snapshot, stop() {enabled = false;}};
}
