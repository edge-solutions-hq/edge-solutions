import {after, beforeEach, describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';

register(new URL('./ts-extension-resolver.mjs', import.meta.url));

const deliveries = [];
let abuseCalls = 0;
let abuseBehavior = 'allowed';
let deliveryBehavior = 'success';

function fakeAbuseAdapter() {
  abuseCalls += 1;
  if (abuseBehavior === 'throw') {
    throw new Error('WAF diagnostic: unavailable');
  }
  return Promise.resolve(abuseBehavior);
}

async function fakeDeliveryAdapter(payload, config) {
  deliveries.push({payload, config});

  if (deliveryBehavior === 'reject') {
    return {ok: false, message: 'provider diagnostic: invalid sender'};
  }

  if (deliveryBehavior === 'throw') {
    throw new Error('network diagnostic: connection reset');
  }

  return {ok: true};
}

const {sendContactEmail} = await import('../src/app/[locale]/contact/actions.ts');
const {submitContactAttempt} = await import('../src/lib/contact/delivery.ts');
const {resolveContactAdapters} = await import('../src/lib/contact/request-adapters.ts');
const {
  normalizeContactRateLimitResult,
} = await import('../src/lib/contact/abuse.ts');
const {resolveBrowserHarnessMode} = await import('../src/lib/contact/browser-harness.ts');

const contactEnvKeys = [
  'NODE_ENV',
  'RESEND_API_KEY',
  'RESEND_FROM_EMAIL',
  'RESEND_TO_EMAIL',
  'PLAYWRIGHT_TEST',
  'PLAYWRIGHT_TEST_TOKEN',
  'VERCEL_ENV',
];
const originalContactEnv = Object.fromEntries(
  contactEnvKeys.map((key) => [key, process.env[key]])
);

after(() => {
  for (const key of contactEnvKeys) {
    const originalValue = originalContactEnv[key];
    if (originalValue === undefined) delete process.env[key];
    else process.env[key] = originalValue;
  }
});

beforeEach(() => {
  abuseCalls = 0;
  abuseBehavior = 'allowed';
  deliveries.length = 0;
  deliveryBehavior = 'success';
  if (originalContactEnv.NODE_ENV === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = originalContactEnv.NODE_ENV;
  process.env.RESEND_API_KEY = 'test-api-key';
  process.env.RESEND_FROM_EMAIL = 'Edge Test <from@example.com>';
  process.env.RESEND_TO_EMAIL = 'inbox@example.com';
  delete process.env.PLAYWRIGHT_TEST;
  delete process.env.PLAYWRIGHT_TEST_TOKEN;
  delete process.env.VERCEL_ENV;
});

function contactForm(overrides = {}) {
  const values = {
    name: '  Ada Lovelace  ',
    email: '  ada@example.com  ',
    service: 'ai',
    message: '  Please automate this detailed workflow.  ',
    company: '',
    ...overrides,
  };
  const formData = new FormData();

  for (const [key, value] of Object.entries(values)) {
    formData.set(key, value);
  }

  return formData;
}

async function submit(formData, overrides = {}) {
  return submitContactAttempt(formData, {
    abuse: overrides.abuse ?? fakeAbuseAdapter,
    deliver: overrides.deliver ?? fakeDeliveryAdapter,
  });
}

describe('contact abuse policy', () => {
  it('normalizes allowed, limited, missing, and blocked WAF results', () => {
    assert.equal(
      normalizeContactRateLimitResult({rateLimited: false}),
      'allowed'
    );
    assert.equal(
      normalizeContactRateLimitResult({rateLimited: true}),
      'limited'
    );
    assert.equal(
      normalizeContactRateLimitResult({rateLimited: false, error: 'not-found'}),
      'unavailable'
    );
    assert.equal(
      normalizeContactRateLimitResult({rateLimited: true, error: 'blocked'}),
      'unavailable'
    );
  });
});

describe('contact request adapters', () => {
  function recordingProviders(rateLimitResult = {rateLimited: false}) {
    const calls = {rateLimits: [], deliveries: 0};
    return {
      calls,
      providers: {
        async checkRateLimit(rateLimitId, options) {
          calls.rateLimits.push({rateLimitId, headers: options.headers});
          return rateLimitResult;
        },
        async deliver() {
          calls.deliveries += 1;
          return {ok: true};
        },
      },
    };
  }

  it('rate-limits production requests with the contact rule and the request headers', async () => {
    const requestHeaders = new Headers({'x-forwarded-for': '203.0.113.7'});
    const {calls, providers} = recordingProviders({rateLimited: true});

    const adapters = resolveContactAdapters(requestHeaders, {}, providers);

    assert.equal(await adapters.abuse(), 'limited');
    assert.deepEqual(calls.rateLimits, [{rateLimitId: 'contact-submit', headers: requestHeaders}]);
    assert.equal(adapters.deliver, providers.deliver);
  });

  it('skips the providers for a verified browser harness request', async () => {
    const env = {PLAYWRIGHT_TEST: '1', PLAYWRIGHT_TEST_TOKEN: 'random-per-run-token'};
    const requestHeaders = new Headers({'x-edge-browser-harness': 'random-per-run-token'});
    const {calls, providers} = recordingProviders();

    const adapters = resolveContactAdapters(requestHeaders, env, providers);

    assert.equal(await adapters.abuse(), 'allowed');
    assert.deepEqual(await adapters.deliver(), {ok: true});
    assert.deepEqual(calls, {rateLimits: [], deliveries: 0});
  });

  it('fails closed without the providers for an unverified harness request or missing headers', async () => {
    const env = {PLAYWRIGHT_TEST: '1', PLAYWRIGHT_TEST_TOKEN: 'random-per-run-token'};
    const {calls, providers} = recordingProviders();

    for (const requestHeaders of [new Headers({'x-edge-browser-harness': 'wrong-token'}), undefined]) {
      const adapters = resolveContactAdapters(requestHeaders, env, providers);
      assert.equal(await adapters.abuse(), 'unavailable');
      assert.deepEqual(await adapters.deliver(), {ok: false});
    }
    assert.deepEqual(calls, {rateLimits: [], deliveries: 0});
  });
});

describe('contact Server Action delivery', () => {
  it('requires the exact per-run request marker for the browser harness', () => {
    const harness = {enabled: '1', expectedToken: 'random-per-run-token'};
    const cases = [
      [{...harness, requestToken: null}, 'unverified'],
      [{...harness, requestToken: 'wrong-token'}, 'unverified'],
      [{...harness, requestToken: 'random-per-run-token'}, 'verified'],
      [{enabled: undefined, expectedToken: undefined, requestToken: null}, 'production'],
    ];

    for (const [input, expected] of cases) {
      assert.equal(resolveBrowserHarnessMode(input), expected, JSON.stringify(input));
    }
  });

  it('fails closed without I/O when browser harness headers are unavailable', async () => {
    process.env.NODE_ENV = 'production';
    process.env.PLAYWRIGHT_TEST = '1';
    process.env.PLAYWRIGHT_TEST_TOKEN = 'random-per-run-token';
    delete process.env.VERCEL_ENV;

    const state = await sendContactEmail({status: 'idle'}, contactForm());

    assert.deepEqual(state, {
      status: 'error',
      messageKey: 'contact.form.genericError',
      outcome: {kind: 'abuse_control_error', service: 'ai'},
    });
  });

  it('allows the first valid attempt, delivers once, and returns success', async () => {
    const state = await submit(contactForm());

    assert.deepEqual(state, {
      status: 'success',
      outcome: {kind: 'success', service: 'ai'},
    });
    assert.equal(abuseCalls, 1);
    assert.deepEqual(deliveries, [
      {
        payload: {
          from: 'Edge Test <from@example.com>',
          to: 'inbox@example.com',
          replyTo: 'ada@example.com',
          subject: '[Edge Solutions] Nouveau message (IA & automatisation) - Ada Lovelace',
          text: [
            'Nom: Ada Lovelace',
            'Email: ada@example.com',
            'Service: IA & automatisation',
            '',
            'Please automate this detailed workflow.',
          ].join('\n'),
        },
        config: {apiKey: 'test-api-key'},
      },
    ]);
  });

  it('suppresses delivery for a limited attempt without exposing diagnostics', async () => {
    abuseBehavior = 'limited';

    const state = await submit(contactForm());

    assert.deepEqual(state, {
      status: 'error',
      messageKey: 'contact.form.rateLimitError',
      outcome: {kind: 'limited', service: 'ai'},
    });
    assert.equal(abuseCalls, 1);
    assert.equal(deliveries.length, 0);
  });

  for (const behavior of ['unavailable', 'throw']) {
    it(`fails closed without delivery when abuse control is ${behavior === 'throw' ? 'throwing' : 'unavailable'}`, async () => {
      abuseBehavior = behavior;

      const state = await submit(contactForm());

      assert.deepEqual(state, {
        status: 'error',
        messageKey: 'contact.form.genericError',
        outcome: {kind: 'abuse_control_error', service: 'ai'},
      });
      assert.equal(abuseCalls, 1);
      assert.equal(deliveries.length, 0);
    });
  }

  it('bypasses abuse control and delivery for invalid data', async () => {
    const state = await submit(
      contactForm({name: 'A', email: 'invalid', message: 'short'})
    );

    assert.partialDeepStrictEqual(state, {
      status: 'error',
      messageKey: 'contact.form.validationError',
      outcome: {
        kind: 'validation_error',
        service: 'ai',
        fieldErrors: {
          name: 'contact.form.fieldErrors.name',
          email: 'contact.form.fieldErrors.email',
          message: 'contact.form.fieldErrors.message',
        },
      },
    });
    assert.equal(abuseCalls, 0);
    assert.equal(deliveries.length, 0);
  });

  it('bypasses abuse control and delivery for honeypot data', async () => {
    const state = await submit(contactForm({company: 'robot-company'}));

    assert.deepEqual(state, {
      status: 'dropped',
      outcome: {kind: 'spam', service: 'ai'},
    });
    assert.equal(abuseCalls, 0);
    assert.equal(deliveries.length, 0);
  });

  it('consumes an allowed decision before resolving delivery configuration', async () => {
    delete process.env.RESEND_API_KEY;

    const state = await submit(contactForm());

    assert.deepEqual(state, {
      status: 'error',
      messageKey: 'contact.form.configError',
      outcome: {kind: 'delivery_error', service: 'ai'},
    });
    assert.equal(abuseCalls, 1);
    assert.equal(deliveries.length, 0);
  });

  for (const behavior of ['reject', 'throw']) {
    it(`hides provider diagnostics when delivery ${behavior === 'throw' ? 'throws' : 'is rejected'}`, async () => {
      deliveryBehavior = behavior;

      const state = await submit(contactForm());

      assert.deepEqual(state, {
        status: 'error',
        messageKey: 'contact.form.genericError',
        outcome: {kind: 'delivery_error', service: 'ai'},
      });
      assert.equal(abuseCalls, 1);
      assert.equal(deliveries.length, 1);
    });
  }

  for (const [service, label] of [['realtime', '3D / XR temps réel'], ['unsure', 'Non précisé']]) {
    it(`labels a ${service} enquiry with its own service in the delivered email`, async () => {
      await submit(contactForm({service}));

      assert.equal(deliveries.length, 1);
      const {subject, text} = deliveries[0].payload;
      assert.equal(subject, `[Edge Solutions] Nouveau message (${label}) - Ada Lovelace`);
      assert.equal(text.split('\n')[2], `Service: ${label}`);
    });
  }
});
