import {OFFER_TRACKS, type OfferTrackSlug} from '@/lib/offer/offer-tracks';

type Translate = (key: string) => string;

export type OfferPresentationRole = 'primary' | 'supporting';
export type OfferVisualRole = 'primary-offer' | 'supporting-offer';
export type OfferVisualEmphasis = 'high' | 'supporting';
export type OfferVisualGroup = 'ai-primary' | 'execution-depth';

type OfferVisualPresentation = {
  priorityRole: OfferPresentationRole;
  visualRole: OfferVisualRole;
  visualEmphasis: OfferVisualEmphasis;
  visualGroup: OfferVisualGroup;
  isPrimary: boolean;
};

export type HeaderOfferNavItem = {
  href: string;
  label: string;
  slug: OfferTrackSlug;
} & OfferVisualPresentation;

export type HomeOfferCard = {
  href: string;
  label: string;
  description: string;
  slug: OfferTrackSlug;
} & OfferVisualPresentation;

export type ServicesHubOfferCard = {
  href: string;
  label: string;
  triggerLabel: string;
  description: string;
  checkCue: string;
  slug: OfferTrackSlug;
} & OfferVisualPresentation;

export type ServicesDecisionItem = {
  slug: OfferTrackSlug;
  label: string;
} & OfferVisualPresentation;

function offerVisualPresentation(priorityRole: OfferPresentationRole): OfferVisualPresentation {
  if (priorityRole === 'primary') {
    return {
      priorityRole,
      visualRole: 'primary-offer',
      visualEmphasis: 'high',
      visualGroup: 'ai-primary',
      isPrimary: true,
    };
  }

  return {
    priorityRole,
    visualRole: 'supporting-offer',
    visualEmphasis: 'supporting',
    visualGroup: 'execution-depth',
    isPrimary: false,
  };
}

function assertSinglePrimaryOfferTrack() {
  const primaryCount = OFFER_TRACKS.filter((track) => track.priorityRole === 'primary').length;

  if (primaryCount !== 1) {
    throw new Error(`Expected exactly one primary offer track, found ${primaryCount}.`);
  }
}

function offerItems<Item>(item: (track: (typeof OFFER_TRACKS)[number]) => Item) {
  assertSinglePrimaryOfferTrack();

  return OFFER_TRACKS.map((track) => ({
    ...item(track),
    slug: track.slug,
    ...offerVisualPresentation(track.priorityRole),
  }));
}

function offerLink(track: (typeof OFFER_TRACKS)[number], translate: Translate) {
  return {href: track.path, label: translate(track.titleKey)};
}

export function getHeaderOfferNavItems(translate: Translate): HeaderOfferNavItem[] {
  return offerItems((track) => ({href: track.path, label: translate(track.navKey)}));
}

export function getHomeOfferCards(translate: Translate): HomeOfferCard[] {
  return offerItems((track) => ({...offerLink(track, translate), description: translate(track.descriptionKey)}));
}

export function getServicesHubOfferCards(translate: Translate): ServicesHubOfferCard[] {
  return offerItems((track) => ({
    ...offerLink(track, translate),
    triggerLabel: translate(track.hubTriggerKey),
    description: translate(track.hubDescriptionKey),
    checkCue: translate(track.hubCheckKey),
  }));
}

export function getServicesDecisionItems(translate: Translate): ServicesDecisionItem[] {
  return offerItems((track) => ({label: translate(track.decisionKey)}));
}
