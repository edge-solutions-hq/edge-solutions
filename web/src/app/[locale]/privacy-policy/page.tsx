import {metadataFromProfile, openProfilePage, type LocalePageProps} from '@/lib/site/locale-page';
import {JsonLd} from '@/components/seo/JsonLd';
import {getPrivacyPolicyPageProfile} from '@/lib/site/page-profiles';
import {site} from '@/lib/site/site';

const privacySectionKeys = [
  'whoWeAre',
  'whatDataWeCollect',
  'cookiesAndGoogleTags',
  'whyWeUseData',
  'dataSharing',
  'dataRetention',
  'yourGdprRights',
  'contact',
  'lastUpdated',
] as const;

export const generateMetadata = metadataFromProfile(getPrivacyPolicyPageProfile);

export default async function PrivacyPolicyPage({params}: LocalePageProps) {
  const {t, profile} = await openProfilePage(params, getPrivacyPolicyPageProfile);
  const sections = privacySectionKeys.map((key) => ({
    key,
    title: t(`privacy.sections.${key}.title`),
    body: t.raw(`privacy.sections.${key}.body`) as string[],
  }));

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <JsonLd data={profile.jsonLd} />

      <header className="border-b border-border pb-6">
        <p className="font-mono text-xs text-syn-green">
          {site.companyName}
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-heading">
          {t('privacy.title')}
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          {t('privacy.intro')}
        </p>
      </header>

      <div className="space-y-7">
        {sections.map((section) => (
          <section key={section.key} aria-labelledby={`privacy-${section.key}`}>
            <h2
              id={`privacy-${section.key}`}
              className="font-mono text-base font-bold text-heading"
            >
              {section.title}
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-6 text-muted-foreground">
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.key === 'contact' ? (
                <p>
                  <a
                    href={`mailto:${site.contactEmail}`}
                    className="text-link underline underline-offset-4 decoration-primary/70 transition-colors hover:decoration-link motion-reduce:transition-none"
                  >
                    {site.contactEmail}
                  </a>
                </p>
              ) : null}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
