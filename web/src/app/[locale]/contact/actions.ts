'use server';

import {Resend} from 'resend';
import {checkRateLimit} from '@vercel/firewall';
import {headers} from 'next/headers.js';
import {
  submitContactAttempt,
  type ContactActionState,
  type ContactDeliveryAdapter,
} from '@/lib/contact/delivery';
import {resolveContactAdapters} from '@/lib/contact/request-adapters';

export type {ContactActionState} from '@/lib/contact/delivery';

const deliverWithResend: ContactDeliveryAdapter = async (payload, config) => {
  const resend = new Resend(config.apiKey);
  const {error} = await resend.emails.send(payload);
  return error ? {ok: false} : {ok: true};
};

async function readRequestHeaders() {
  try {
    return await headers();
  } catch {
    return undefined;
  }
}

export async function sendContactEmail(
  _prevState: ContactActionState,
  formData: FormData
): Promise<ContactActionState> {
  const adapters = resolveContactAdapters(await readRequestHeaders(), process.env, {
    checkRateLimit,
    deliver: deliverWithResend,
  });
  return submitContactAttempt(formData, adapters);
}
