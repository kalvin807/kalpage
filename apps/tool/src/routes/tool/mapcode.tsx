import { lazy, Suspense, useRef, useState } from 'react';
import { ClientOnly, createFileRoute } from '@tanstack/react-router';
import { IconLoader2, IconX } from '@tabler/icons-react';
import { faqStructuredData, toolPageStructuredData } from '@/lib/structured-data';
import { SITE_URL } from '@/lib/site';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/copy-button';
import { ToolFaqSection } from '@/components/tool-faq';
import { isInJapan, parseInput, type LatLng, type Place } from '@/lib/mapcode';
import { maybeLookupMapcode, maybeLookupPlace } from '@/lib/mapcode/server';

// MapLibre needs `window` and WebGL, so the map is code-split and only rendered on the client.
const MapPicker = lazy(() => import('@/components/map-picker').then((module) => ({ default: module.MapPicker })));

const PAGE_TITLE = 'Address to Mapcode | kalvin.io';
const PAGE_DESCRIPTION =
  'Free Japanese mapcode lookup from addresses, Google Maps or Apple Maps share links, and latitude/longitude coordinates. Covers all of Japan.';
const OG_IMAGE_ALT = 'Kal.L — kalvin.io';

const FAQ = [
  {
    question: 'What is a Mapcode?',
    answer:
      'A Mapcode is a numeric code representing a location in Japan, widely used for entering destinations into Japanese car navigation systems. "MAPCODE" is a registered trademark of DENSO Corporation.',
  },
  {
    question: 'What inputs are supported?',
    answer:
      'Japanese addresses, Google Maps or Apple Maps share links, and latitude/longitude coordinates (e.g. 26.694333, 127.877833). You can also tap directly on the map.',
  },
  {
    question: 'Does it work outside Japan?',
    answer: 'No. Mapcodes are only supported for locations inside Japan.',
  },
  {
    question: 'Can I fine-tune the pin location?',
    answer: 'Yes. Tap anywhere on the map or drag the pin to recalculate the mapcode for that exact spot.',
  },
] as const;

export const Route = createFileRoute('/tool/mapcode')({
  component: MapcodePage,
  head: () => ({
    meta: [
      { title: PAGE_TITLE },
      { name: 'description', content: PAGE_DESCRIPTION },
      { property: 'og:url', content: `${SITE_URL}/tool/mapcode` },
      { property: 'og:title', content: PAGE_TITLE },
      { property: 'og:description', content: PAGE_DESCRIPTION },
      { property: 'og:image:alt', content: OG_IMAGE_ALT },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: PAGE_TITLE },
      { name: 'twitter:description', content: PAGE_DESCRIPTION },
      { name: 'twitter:image:alt', content: OG_IMAGE_ALT },
    ],
    links: [{ rel: 'canonical', href: `${SITE_URL}/tool/mapcode` }],
    scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify(
          toolPageStructuredData({
            name: 'Address to Mapcode',
            path: '/tool/mapcode',
            description: PAGE_DESCRIPTION,
            breadcrumbName: 'Address to Mapcode',
          }),
        ),
      },
      { type: 'application/ld+json', children: JSON.stringify(faqStructuredData(FAQ)) },
    ],
  }),
});

const EXAMPLE_INPUTS = ['東京都渋谷区千駄ヶ谷1-5-5', '沖縄県那覇市首里金城町1-2', '26.694333, 127.877833'] as const;
const MAPCODE_ERROR_ID = 'mapcode-input-error';

const NOT_FOUND_MESSAGE = 'Location not found. Try a Japanese address, map link, or tap on the map to drop a pin.';
const OUTSIDE_JAPAN_MESSAGE = 'Mapcodes are only supported for locations inside Japan.';
const NO_MAPCODE_MESSAGE = 'No mapcode was found for this location.';
const APPROXIMATE_MESSAGE =
  'Exact street number could not be resolved; showing the area center. Drag the pin to your exact destination.';
const LOOKUP_FAILED_MESSAGE = 'Something went wrong while looking up this location. Please try again.';

interface LookupError {
  readonly message: string;
  /** Technical cause (upstream status, API error), shown small so a misconfigured key is diagnosable. */
  readonly detail?: string;
}

interface LookupState {
  readonly place?: Place;
  readonly mapcode?: string;
  readonly loading: boolean;
  readonly error?: LookupError;
}

function MapcodePage() {
  const [input, setInput] = useState('');
  const [state, setState] = useState<LookupState>({ loading: false });
  const latestRequest = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Each lookup supersedes the previous one, so a slow response can't overwrite a newer pin.
  const lookup = async (findPlace: () => Promise<Place | undefined>) => {
    const request = ++latestRequest.current;
    const isStale = () => request !== latestRequest.current;
    setState((previous) => ({ place: previous.place, loading: true }));
    try {
      const place = await findPlace();
      if (isStale()) {
        return;
      }
      if (!place) {
        setState({ loading: false, error: { message: NOT_FOUND_MESSAGE } });
        return;
      }
      if (!isInJapan(place.point)) {
        setState({ place, loading: false, error: { message: OUTSIDE_JAPAN_MESSAGE } });
        return;
      }
      setState({ place, loading: true });
      const mapcode = await maybeLookupMapcode({ data: place.point });
      if (isStale()) {
        return;
      }
      setState({ place, mapcode, loading: false, error: mapcode ? undefined : { message: NO_MAPCODE_MESSAGE } });
    } catch (error) {
      if (isStale()) {
        return;
      }
      console.error('Mapcode lookup failed:', error);
      // Keep the last pin so a failed lookup after a map tap doesn't make it vanish.
      setState((previous) => ({
        place: previous.place,
        loading: false,
        error: { message: LOOKUP_FAILED_MESSAGE, detail: error instanceof Error ? error.message : String(error) },
      }));
    }
  };

  // Coordinates and bad links are handled locally; everything else needs the server (redirects, geocoding).
  const submit = (text: string) => {
    setInput(text);
    const parsed = parseInput(text);
    if (parsed.type === 'empty') {
      return;
    }
    if (parsed.type === 'invalid') {
      latestRequest.current++;
      setState({ loading: false, error: { message: parsed.error } });
      return;
    }
    if (parsed.type === 'point') {
      void lookup(async () => ({ point: parsed.point, label: parsed.label }));
      return;
    }
    void lookup(() => maybeLookupPlace({ data: { text } }));
  };

  const pickPoint = (point: LatLng) => {
    void lookup(async () => ({ point }));
  };

  return (
    <>
      <p className="mt-0 mb-6 text-sm text-text-muted">
        Look up a Japanese car-navigation mapcode from an address, a Google Maps or Apple Maps share link, or
        latitude/longitude coordinates.
      </p>

      {/* Input */}
      <div className="mb-6">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit(input);
          }}
          className="flex items-center border border-line transition-colors focus-within:border-link hover:border-text-muted"
        >
          <Input
            ref={inputRef}
            value={input}
            onValueChange={setInput}
            placeholder="Address, Google / Apple Maps link, or lat, lng"
            className="h-12 flex-1 border-0 bg-transparent px-4 text-base text-text-heading placeholder:text-text-muted/70 focus-visible:ring-0 dark:bg-transparent sm:h-14"
            aria-label="Address, map link, or coordinates"
            aria-invalid={state.error ? true : undefined}
            aria-describedby={state.error ? MAPCODE_ERROR_ID : undefined}
            enterKeyHint="search"
          />
          {input && (
            <button
              type="button"
              onClick={() => {
                setInput('');
                inputRef.current?.focus();
              }}
              aria-label="Clear input"
              className="flex size-9 shrink-0 items-center justify-center text-text-muted transition-[color,background-color,transform] duration-150 ease-out hover:bg-surface-hover hover:text-text-heading active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <IconX className="size-4" aria-hidden="true" />
            </button>
          )}
          <Button type="submit" size="lg" className="mr-2 min-w-20" disabled={state.loading}>
            {state.loading ? <IconLoader2 className="animate-spin" aria-label="Searching" /> : 'Lookup'}
          </Button>
        </form>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {EXAMPLE_INPUTS.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => submit(example)}
              className="border border-transparent px-2 py-1 text-xs text-text-muted transition-[color,border-color,transform] duration-150 ease-out hover:border-line hover:text-text-heading active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      {/* Result */}
      {state.error && <ErrorState error={state.error} />}
      {state.place && <ResultCard place={state.place} mapcode={state.mapcode} loading={state.loading} />}

      {/* Map */}
      <div className="mt-6">
        <ClientOnly fallback={<MapPlaceholder />}>
          <Suspense fallback={<MapPlaceholder />}>
            <MapPicker point={state.place?.point} onPick={pickPoint} />
          </Suspense>
        </ClientOnly>
        <p className="mt-2 mb-0 text-xs text-text-muted">Tap the map or drag the pin to adjust the location.</p>
      </div>

      <MapcodeGuideSections />

      <p className="mt-14 mb-0 border-t border-line pt-4 text-xs text-text-muted">
        Mapcodes are provided by japanmapcode.com. “MAPCODE” is a registered trademark of DENSO Corporation.
      </p>
    </>
  );
}

// --- UI Components ---

function MapPlaceholder() {
  return <div className="h-72 w-full border border-line bg-surface-hover motion-safe:animate-pulse sm:h-96" />;
}

interface ErrorStateProps {
  readonly error: LookupError;
}

function ErrorState({ error }: ErrorStateProps) {
  return (
    <div
      id={MAPCODE_ERROR_ID}
      role="alert"
      className="mb-4 border border-destructive/50 px-4 py-3 text-sm text-destructive"
    >
      {error.message}
      {error.detail && <p className="m-0 mt-1 text-xs break-words opacity-70">{error.detail}</p>}
    </div>
  );
}

interface ResultCardProps {
  readonly place: Place;
  readonly mapcode?: string;
  readonly loading: boolean;
}

function ResultCard({ place, mapcode, loading }: ResultCardProps) {
  const coordinates = `${place.point.lat.toFixed(6)}, ${place.point.lng.toFixed(6)}`;
  return (
    <div role="status" aria-busy={loading || undefined} className="border border-line">
      <div className="border-b border-line px-4 py-4">
        <div className="mb-1 font-mono text-[0.7rem] tracking-[0.06em] text-text-muted uppercase">Mapcode</div>
        <div
          className={`flex min-h-10 items-center gap-2 transition-opacity duration-150 ${loading ? 'opacity-40' : 'opacity-100'}`}
        >
          {loading && !mapcode ? (
            <span className="inline-block h-8 w-44 bg-surface-hover motion-safe:animate-pulse" aria-label="Searching" />
          ) : (
            <span className="font-mono text-3xl font-semibold text-text-heading tabular-nums">
              {mapcode ?? '— — —'}
            </span>
          )}
          {mapcode && !loading && <CopyButton text={mapcode} />}
        </div>
        {place.approximate && <p className="m-0 mt-2 text-xs text-text-muted">{APPROXIMATE_MESSAGE}</p>}
      </div>
      <dl className="m-0 text-sm">
        {place.label && (
          <div className="grid grid-cols-[6rem_minmax(0,1fr)] border-b border-line">
            <dt className="px-4 py-2 font-mono text-xs text-text-muted uppercase">Place</dt>
            <dd className="m-0 border-l border-line px-3 py-2 break-words text-text-heading">{place.label}</dd>
          </div>
        )}
        <div className="grid grid-cols-[6rem_minmax(0,1fr)]">
          <dt className="px-4 py-2 font-mono text-xs text-text-muted uppercase">Coords</dt>
          <dd className="m-0 flex items-center gap-1 border-l border-line px-3 py-2 font-mono text-text-heading tabular-nums">
            {coordinates}
            <CopyButton text={coordinates} />
          </dd>
        </div>
      </dl>
    </div>
  );
}

function MapcodeGuideSections() {
  return (
    <>
      <section className="mt-16">
        <h2 className="station-heading m-0 mb-4 text-xs font-semibold tracking-[0.14em] text-text-muted uppercase">
          About Mapcode
        </h2>
        <p className="m-0 text-sm leading-relaxed text-text-muted">
          A Mapcode identifies any spot in Japan with a short string of digits, making it easy to enter destinations
          into Japanese car navigation systems without typing Japanese addresses. “MAPCODE” is a registered trademark of
          DENSO Corporation.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="station-heading m-0 mb-4 text-xs font-semibold tracking-[0.14em] text-text-muted uppercase">
          How to Use
        </h2>
        <ol className="m-0 list-decimal space-y-2 border-t border-line pt-4 pl-5 text-sm leading-relaxed text-text-muted">
          <li>Enter a Japanese address, a Google Maps or Apple Maps share link, or latitude/longitude coordinates.</li>
          <li>Click “Lookup”, or tap anywhere on the map to place the pin.</li>
          <li>Copy the mapcode and enter it into your car navigation system.</li>
        </ol>
      </section>

      <section className="mt-12">
        <h2 className="station-heading m-0 mb-4 text-xs font-semibold tracking-[0.14em] text-text-muted uppercase">
          Coverage
        </h2>
        <p className="m-0 text-sm leading-relaxed text-text-muted">
          Works for addresses and locations across Japan. If a street number cannot be resolved, the pin lands at the
          area center so you can drag it to the exact spot. Mapcodes are retrieved from japanmapcode.com.
        </p>
      </section>

      <ToolFaqSection items={FAQ} />
    </>
  );
}
