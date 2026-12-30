// Only used by smoke.mjs for its read-only probes. Share a delay budget across
// all endpoints. Never retry deployment, QR pairing or message delivery.
import {setTimeout as delay} from 'node:timers/promises';

export function freshRoute(fetcher=fetch, wait=delay, attempts=12) {
  return async (url, options) => {
    for (;;) {
      const res=await fetcher(url,{...options,signal:AbortSignal.timeout(15000)});
      if(res.status!==404 || !res.headers.get('content-type')?.startsWith('text/html') || attempts<=0) return res;
      await res.body?.cancel();
      attempts--;
      await wait(10000);
    }
  };
}
