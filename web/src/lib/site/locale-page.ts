import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';

export type LocalePageProps = {
  params: Promise<{locale: string}>;
};

export function metadataFromProfile(profile: (locale: string) => {metadata: Metadata}) {
  return async ({params}: LocalePageProps): Promise<Metadata> => profile((await params).locale).metadata;
}

export async function openLocalePage(params: LocalePageProps['params']) {
  const {locale} = await params;
  setRequestLocale(locale);
  return {locale, t: await getTranslations()};
}

export async function openProfilePage<Profile>(
  params: LocalePageProps['params'],
  profileOf: (locale: string) => Profile
) {
  const page = await openLocalePage(params);
  return {...page, profile: profileOf(page.locale)};
}
