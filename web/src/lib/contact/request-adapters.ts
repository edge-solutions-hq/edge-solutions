import {
  CONTACT_RATE_LIMIT_ID,
  normalizeContactRateLimitResult,
  type ContactAbuseAdapter,
  type ContactRateLimitResult,
} from './abuse';
import {BROWSER_HARNESS_HEADER, resolveBrowserHarnessMode} from './browser-harness';
import type {ContactDeliveryAdapter} from './delivery';

export type ContactAdapters = {
  abuse: ContactAbuseAdapter;
  deliver: ContactDeliveryAdapter;
};

export type ContactProviders<RequestHeaders extends Headers> = {
  checkRateLimit: (
    rateLimitId: string,
    options: {headers: RequestHeaders}
  ) => Promise<ContactRateLimitResult>;
  deliver: ContactDeliveryAdapter;
};

const deliverWithoutIo: ContactDeliveryAdapter = async () => ({ok: true});
const rejectDelivery: ContactDeliveryAdapter = async () => ({ok: false});
const allowWithoutIo: ContactAbuseAdapter = async () => 'allowed';
const rejectAbuse: ContactAbuseAdapter = async () => 'unavailable';

const failClosed: ContactAdapters = {abuse: rejectAbuse, deliver: rejectDelivery};

export function resolveContactAdapters<RequestHeaders extends Headers>(
  requestHeaders: RequestHeaders | undefined,
  env: Record<string, string | undefined>,
  providers: ContactProviders<RequestHeaders>
): ContactAdapters {
  if (!requestHeaders) return failClosed;

  const mode = resolveBrowserHarnessMode({
    enabled: env.PLAYWRIGHT_TEST,
    expectedToken: env.PLAYWRIGHT_TEST_TOKEN,
    requestToken: requestHeaders.get(BROWSER_HARNESS_HEADER),
  });

  if (mode === 'production') {
    return {
      abuse: async () => normalizeContactRateLimitResult(
        await providers.checkRateLimit(CONTACT_RATE_LIMIT_ID, {headers: requestHeaders})
      ),
      deliver: providers.deliver,
    };
  }

  return mode === 'verified'
    ? {abuse: allowWithoutIo, deliver: deliverWithoutIo}
    : failClosed;
}
