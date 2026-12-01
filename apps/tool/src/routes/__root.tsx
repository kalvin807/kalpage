import { HeadContent, Outlet, Scripts, createRootRoute, useMatches } from '@tanstack/react-router';
import { ThemeProvider, THEME_INIT_SCRIPT } from '@/lib/theme-provider';

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    readonly lang?: string;
  }
}

const NOT_FOUND_TITLE = 'Page Not Found | kalvin.io';
const NOT_FOUND_DESCRIPTION =
  'The page you are looking for could not be found. Return to the home page or browse the tools.';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: NOT_FOUND_TITLE },
      { name: 'description', content: NOT_FOUND_DESCRIPTION },
      { name: 'robots', content: 'noindex' },
    ],
    scripts: [{ children: THEME_INIT_SCRIPT }],
  }),
  component: RootLayout,
  shellComponent: RootDocument,
  notFoundComponent: NotFoundPage,
});

function RootLayout() {
  return (
    <ThemeProvider>
      <Outlet />
    </ThemeProvider>
  );
}

function useDocumentLang() {
  const matches = useMatches();
  const langs = matches.flatMap((match) => match.staticData.lang ?? []);
  return langs.at(-1) ?? 'en';
}

function RootDocument({ children }: { readonly children: React.ReactNode }) {
  const lang = useDocumentLang();

  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function NotFoundPage() {
  return (
    <main className="not-found">
      <style>{`
        body { margin: 0; }
        .not-found {
          min-height: 100dvh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 0.75rem;
          padding: 2rem;
          background: oklch(0.18 0 0);
          color: oklch(0.9 0 0);
          font: 0.9375rem/1.65 ui-monospace, SFMono-Regular, Menlo, 'Hiragino Sans', monospace;
          -webkit-font-smoothing: antialiased;
        }
        .not-found__code { margin: 0; font-size: 0.8rem; color: oklch(0.66 0 0); }
        .not-found h1 { margin: 0; font-size: 1.25rem; color: oklch(0.98 0 0); }
        .not-found p { margin: 0; max-width: 32rem; }
        .not-found__detail { color: oklch(0.66 0 0); }
        .not-found a { color: oklch(0.76 0.11 238); text-decoration: none; }
        .not-found a:focus-visible { outline: 2px solid oklch(0.76 0.11 238 / 0.8); outline-offset: 2px; }
        @media (hover: hover) and (pointer: fine) {
          .not-found a:hover { text-decoration: underline; text-underline-offset: 0.2em; }
        }
        @media (prefers-color-scheme: light) {
          .not-found { background: oklch(0.985 0 0); color: oklch(0.3 0 0); }
          .not-found h1 { color: oklch(0.18 0 0); }
          .not-found__code, .not-found__detail { color: oklch(0.5 0 0); }
          .not-found a { color: oklch(0.5 0.14 245); }
          .not-found a:focus-visible { outline-color: oklch(0.5 0.14 245 / 0.8); }
        }
      `}</style>
      <p className="not-found__code">404</p>
      <h1>Page not found</h1>
      <p className="not-found__detail">The page you are looking for does not exist or may have been moved.</p>
      <p>
        <a href="/">Home</a> / <a href="/tool">Tools</a>
      </p>
    </main>
  );
}
