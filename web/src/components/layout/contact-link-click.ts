import type * as React from 'react';
import {trackContactCtaClick} from '@/lib/analytics/events';
import {shouldOpenContactModalForClick, type useContactModal} from '@/components/contact/ContactModalContext';

type ContactLink = {
  href: string;
  trackingPayload?: Parameters<typeof trackContactCtaClick>[0] | null;
};

export function openContactModalOnClick(
  event: React.MouseEvent<HTMLElement>,
  link: ContactLink,
  contactModal: ReturnType<typeof useContactModal>,
  beforeOpen?: () => void
) {
  if (!link.trackingPayload || event.defaultPrevented) return false;
  trackContactCtaClick(link.trackingPayload);
  if (!contactModal || !shouldOpenContactModalForClick(event)) return false;

  event.preventDefault();
  beforeOpen?.();
  contactModal.openContactModal({href: link.href});
  return true;
}
