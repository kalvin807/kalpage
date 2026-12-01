import { Link, Outlet, createFileRoute, useMatches } from '@tanstack/react-router';
import { SITE_URL } from '@/lib/site';
import { GlobalErrorComponent } from '@/components/error-boundary';
import { ThemeToggle } from '@/components/theme-toggle';

import avatarUrl from '@/assets/avatar.webp';

import toolCss from '@/styles/tool.css?url';

const TOOL_NAME = 'kalvin.io/tool';
const TOOL_TITLE = 'Tools | kalvin.io';
const TOOL_DESCRIPTION =
  'Free utilities for Japanese dates and locations — Japanese era date converter and Japan mapcode lookup.';
const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;
const OG_IMAGE_ALT = 'Kal.L — kalvin.io';

export const Route = createFileRoute('/tool')({
  staticData: { lang: 'en' },
  head: () => ({
    meta: [
      { title: TOOL_TITLE },
      { name: 'description', content: TOOL_DESCRIPTION },
      { name: 'author', content: 'Kal.L' },
      { name: 'robots', content: 'index,follow,max-image-preview:large' },
      { name: 'theme-color', content: '#14161a' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: `${SITE_URL}/tool` },
      { property: 'og:title', content: TOOL_TITLE },
      { property: 'og:description', content: TOOL_DESCRIPTION },
      { property: 'og:image', content: OG_IMAGE_URL },
      { property: 'og:image:secure_url', content: OG_IMAGE_URL },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: OG_IMAGE_ALT },
      { property: 'og:site_name', content: TOOL_NAME },
      { property: 'og:locale', content: 'en_US' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: TOOL_TITLE },
      { name: 'twitter:description', content: TOOL_DESCRIPTION },
      { name: 'twitter:image', content: OG_IMAGE_URL },
      { name: 'twitter:image:alt', content: OG_IMAGE_ALT },
      { name: 'twitter:domain', content: 'kalvin.io' },
    ],
    links: [
      {
        rel: 'icon',
        href: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🔧</text></svg>',
      },
      { rel: 'stylesheet', href: toolCss },
    ],
  }),
  component: ToolLayout,
  errorComponent: GlobalErrorComponent,
});

const PAGE_TITLES: Record<string, string> = {
  '/tool/date': 'Japanese Date Converter',
  '/tool/mapcode': 'Address to Mapcode',
};

function ToolLayout() {
  const matches = useMatches();
  const currentRoute = matches[matches.length - 1];
  const pathname = currentRoute?.pathname;
  const pageTitle = pathname ? PAGE_TITLES[pathname] : undefined;
  const onToolIndex = pathname === '/tool';

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-bg focus:p-3"
      >
        Skip to content
      </a>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-2xl items-center gap-2 px-5 py-3.5">
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
            <a
              href="/"
              className="flex shrink-0 items-center gap-2.5 font-semibold tracking-[-0.01em] text-text-heading hover:no-underline"
            >
              <img
                src={avatarUrl}
                alt=""
                width={24}
                height={24}
                loading="eager"
                className="size-6 [image-rendering:pixelated]"
              />
              kalvin.io
            </a>
            <span aria-hidden="true" className="font-mono text-text-muted">
              /
            </span>
            <Link
              to="/tool"
              aria-current={onToolIndex ? 'page' : undefined}
              className={
                onToolIndex
                  ? 'shrink-0 font-medium text-text-heading'
                  : 'shrink-0 text-text-muted transition-colors duration-150 hover:text-text-heading'
              }
            >
              tool
            </Link>
            {pageTitle && (
              <>
                <span aria-hidden="true" className="font-mono text-text-muted">
                  /
                </span>
                <span aria-current="page" className="truncate font-medium text-text-heading">
                  {pageTitle}
                </span>
              </>
            )}
          </nav>
          <div className="ml-auto shrink-0">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-2xl px-5 pt-12 pb-20 sm:pt-16">
        {pageTitle && (
          <h1 className="m-0 mb-4 text-2xl font-semibold tracking-[-0.015em] text-text-heading sm:text-[1.75rem]">
            {pageTitle}
          </h1>
        )}
        <Outlet />
      </main>
    </>
  );
}
