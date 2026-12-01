import { createFileRoute, Link } from '@tanstack/react-router';
import { breadcrumbStructuredData, WEBSITE_ID } from '@/lib/structured-data';
import { SITE_URL } from '@/lib/site';

const PAGE_TITLE = 'Tools | kalvin.io';
const PAGE_DESCRIPTION =
  'Free utilities for Japanese dates and locations — Japanese era date converter and Japan mapcode lookup.';

const TOOLS = [
  {
    to: '/tool/date' as const,
    title: 'Japanese Date Converter',
    description: 'Convert between Gregorian and Japanese era dates (Reiwa, Heisei, Showa, Taisho, Meiji).',
  },
  {
    to: '/tool/mapcode' as const,
    title: 'Address to Mapcode',
    description: 'Find Japanese car-navigation mapcodes from addresses, Google/Apple Maps links, or coordinates.',
  },
] as const;

const STRUCTURED_DATA = [
  {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${SITE_URL}/tool#page`,
    name: 'Tools',
    url: `${SITE_URL}/tool`,
    description: PAGE_DESCRIPTION,
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    hasPart: TOOLS.map((tool) => ({
      '@type': 'WebApplication',
      name: tool.title,
      url: new URL(tool.to, SITE_URL).href,
      description: tool.description,
      applicationCategory: 'UtilitiesApplication',
      inLanguage: 'en',
    })),
  },
  breadcrumbStructuredData([
    { name: 'Kal.L', path: '/' },
    { name: 'Tools', path: '/tool' },
  ]),
];

export const Route = createFileRoute('/tool/')({
  component: ToolsIndexPage,
  head: () => ({
    meta: [
      { title: PAGE_TITLE },
      { name: 'description', content: PAGE_DESCRIPTION },
      { property: 'og:url', content: `${SITE_URL}/tool` },
      { property: 'og:title', content: PAGE_TITLE },
      { property: 'og:description', content: PAGE_DESCRIPTION },
      { name: 'twitter:title', content: PAGE_TITLE },
      { name: 'twitter:description', content: PAGE_DESCRIPTION },
    ],
    links: [{ rel: 'canonical', href: `${SITE_URL}/tool` }],
    scripts: [{ type: 'application/ld+json', children: JSON.stringify(STRUCTURED_DATA) }],
  }),
});

function ToolsIndexPage() {
  return (
    <>
      <h1 className="m-0 mb-3 text-2xl font-semibold tracking-[-0.015em] text-text-heading sm:text-[1.75rem]">Tools</h1>
      <p className="mt-0 mb-8 text-[0.96875rem] text-text-muted">
        Small, free utilities for Japanese dates and locations.
      </p>

      <ul className="m-0 list-none border-t border-line p-0">
        {TOOLS.map((tool) => (
          <li key={tool.to} className="border-b border-line">
            <Link
              to={tool.to}
              className="group flex flex-col gap-1.5 px-1 py-4 text-text transition-colors duration-150 ease-out hover:bg-surface-hover hover:no-underline motion-reduce:transition-none sm:px-3 sm:py-5"
            >
              <span className="flex items-baseline justify-between gap-4 text-[1.0625rem] font-semibold text-text-heading">
                <span>{tool.title}</span>
                <span
                  aria-hidden="true"
                  className="font-mono text-sm text-link transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                >
                  →
                </span>
              </span>
              <span className="text-sm text-text-muted">{tool.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
