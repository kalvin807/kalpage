import { useEffect, useMemo, useRef, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { IconCalendar, IconX } from '@tabler/icons-react';
import { faqStructuredData, toolPageStructuredData } from '@/lib/structured-data';
import { SITE_URL } from '@/lib/site';
import { Input } from '@/components/ui/input';
import { CopyButton } from '@/components/copy-button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ToolFaqSection } from '@/components/tool-faq';
import {
  formatIsoWithPrecision,
  getTodayIso,
  JAPANESE_ERAS,
  parseInput,
  processParsedDate,
  type AlternativeResult,
  type ConversionResult,
  type DateExtras,
  type ProcessedDateResult,
} from '@/lib/japanese-date';

const PAGE_TITLE = 'Japanese Date Converter | kalvin.io';
const PAGE_DESCRIPTION =
  'Free converter between Western (Gregorian) and Japanese era dates (Meiji, Taisho, Showa, Heisei, Reiwa), with zodiac, weekday, Japanese public holidays, and star sign.';
const OG_IMAGE_ALT = 'Kal.L — kalvin.io';

const FAQ = [
  {
    question: 'How does Japanese era conversion work?',
    answer:
      'Japanese era years are calculated from each era’s starting year—for example, Reiwa 6 is 2024. You can enter formats like "2024-01-15", "Jan 15, 2024", "Reiwa 6 Jan 15", "R6.1.15", "令和6年1月15日", or "19970224".',
  },
  {
    question: 'Which eras are supported?',
    answer: 'Meiji, Taisho, Showa, Heisei, and Reiwa—covering every date from October 23, 1868 (Meiji 1) onward.',
  },
  {
    question: 'Are dates before Meiji supported?',
    answer: 'No. Dates prior to the Meiji era (before October 23, 1868) are not supported.',
  },
  {
    question: 'What extra information is shown?',
    answer:
      'Alongside the converted date, the tool displays the weekday, Japanese public holiday (if any), Chinese zodiac, star sign, and distance from today (including age for past dates).',
  },
] as const;

const CONVERSION_EXAMPLES = [
  { input: 'R6.1.15', japanese: '令和6年1月15日', western: '2024-01-15' },
  { input: 'H31.4.30', japanese: '平成31年4月30日', western: '2019-04-30' },
  { input: 'S64.1.1', japanese: '昭和64年1月1日', western: '1989-01-01' },
  { input: 'Taisho 1', japanese: '大正元年', western: '1912' },
  { input: 'Meiji 1', japanese: '明治元年', western: '1868' },
] as const;

const QUICK_INPUTS = ['Today', 'Yesterday', 'Tomorrow'] as const;
const EXAMPLE_INPUTS = ['Reiwa 6 Jan 15', 'R6.1.15', '2024-01-15', '19970224'] as const;
const DATE_ERROR_ID = 'date-input-error';

export const Route = createFileRoute('/tool/date')({
  component: DateConverterPage,
  head: () => ({
    meta: [
      { title: PAGE_TITLE },
      { name: 'description', content: PAGE_DESCRIPTION },
      { property: 'og:url', content: `${SITE_URL}/tool/date` },
      { property: 'og:title', content: PAGE_TITLE },
      { property: 'og:description', content: PAGE_DESCRIPTION },
      { property: 'og:image:alt', content: OG_IMAGE_ALT },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: PAGE_TITLE },
      { name: 'twitter:description', content: PAGE_DESCRIPTION },
      { name: 'twitter:image:alt', content: OG_IMAGE_ALT },
    ],
    links: [{ rel: 'canonical', href: `${SITE_URL}/tool/date` }],
    scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify(
          toolPageStructuredData({
            name: 'Japanese Date Converter',
            path: '/tool/date',
            description: PAGE_DESCRIPTION,
            breadcrumbName: 'Japanese Date Converter',
          }),
        ),
      },
      { type: 'application/ld+json', children: JSON.stringify(faqStructuredData(FAQ)) },
    ],
  }),
});

function DateConverterPage() {
  const [input, setInput] = useState(getTodayIso);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const result = useMemo(() => processParsedDate(parseInput(input)), [input]);
  const selectedDate = result.conversion?.western.date;
  const selectedIso = selectedDate ? formatIsoWithPrecision(selectedDate, 'day') : undefined;
  const selectedMonth = selectedDate ? formatIsoWithPrecision(selectedDate, 'month') : undefined;
  const isInvalid = result.type === 'invalid';

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleClear = () => {
    setInput('');
    inputRef.current?.focus();
  };

  const handleSelectExample = (value: string) => {
    setInput(value);
    inputRef.current?.focus();
  };

  return (
    <>
      <p className="mt-0 mb-6 text-sm text-text-muted">
        Convert between Western and Japanese era dates (Meiji through Reiwa). Enter any date to view its era, zodiac,
        weekday, Japanese holiday, star sign, and relative offset.
      </p>

      {/* Input */}
      <div className="mb-8">
        <div className="relative flex items-center border border-line transition-colors duration-150 focus-within:border-link hover:border-text-muted">
          <Input
            ref={inputRef}
            value={input}
            onValueChange={setInput}
            placeholder="2024-01-15, Reiwa 6, R6.1.15..."
            className="h-12 flex-1 border-0 bg-transparent px-4 font-mono text-base text-text-heading tabular-nums placeholder:text-text-muted/70 focus-visible:ring-0 dark:bg-transparent sm:h-14 sm:text-lg"
            aria-label="Date input"
            aria-invalid={isInvalid || undefined}
            aria-describedby={isInvalid ? DATE_ERROR_ID : undefined}
          />
          {input && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear input"
              className="flex size-9 shrink-0 items-center justify-center text-text-muted transition-[color,background-color,transform] duration-150 ease-out hover:bg-surface-hover hover:text-text-heading active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <IconX className="size-4" aria-hidden="true" />
            </button>
          )}
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger
              className="mr-2 flex size-9 shrink-0 items-center justify-center text-text-muted transition-[color,background-color,transform] duration-150 ease-out hover:bg-surface-hover hover:text-text-heading active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
              aria-label="Pick from calendar"
            >
              <IconCalendar className="size-4.5" aria-hidden="true" />
            </PopoverTrigger>
            <PopoverContent align="end" className="w-auto p-0 shadow-none ring-line">
              <Calendar
                value={selectedIso}
                onValueChange={(next) => {
                  setInput(next);
                  setCalendarOpen(false);
                }}
                defaultMonth={selectedMonth}
              />
            </PopoverContent>
          </Popover>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {QUICK_INPUTS.map((quick) => (
            <button
              key={quick}
              type="button"
              onClick={() => setInput(quick)}
              aria-pressed={input === quick}
              className="border border-line px-2.5 py-1 text-xs text-text-heading transition-[border-color,background-color,transform] duration-150 ease-out hover:border-text-muted hover:bg-surface-hover active:scale-[0.97] aria-pressed:border-link motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              {quick}
            </button>
          ))}
          <span className="mx-1 h-3.5 w-px bg-line" aria-hidden="true" />
          {EXAMPLE_INPUTS.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setInput(example)}
              aria-pressed={input === example}
              className="border border-transparent px-2 py-1 font-mono text-xs text-text-muted transition-[color,border-color,transform] duration-150 ease-out hover:border-line hover:text-text-heading active:scale-[0.97] aria-pressed:border-line aria-pressed:text-text-heading motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <ResultsSection result={result} onFillToday={() => setInput(getTodayIso())} />

      {/* Conversion examples */}
      <ConversionExamplesSection onSelect={handleSelectExample} />

      {/* Era Reference */}
      <EraReferenceSection />

      {/* FAQ */}
      <ToolFaqSection items={FAQ} />
    </>
  );
}

interface ResultsSectionProps {
  readonly result: ProcessedDateResult;
  readonly onFillToday: () => void;
}

function ResultsSection({ result, onFillToday }: ResultsSectionProps) {
  if (result.type === 'empty') {
    return <EmptyState onFillToday={onFillToday} />;
  }
  if (result.type === 'invalid') {
    return <ErrorState message={result.error ?? 'Invalid input'} />;
  }
  if (result.type === 'ambiguous' && result.alternatives) {
    return <AmbiguousResults alternatives={result.alternatives} />;
  }
  if (result.conversion) {
    return <ConversionCards conversion={result.conversion} extras={result.extras} />;
  }
  return null;
}

function EmptyState({ onFillToday }: { readonly onFillToday: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 border border-line py-6 text-center text-sm text-text-muted">
      <p className="m-0">Enter a date to convert</p>
      <button
        type="button"
        onClick={onFillToday}
        className="border border-line px-3 py-1.5 text-xs text-text-heading transition-[border-color,background-color,transform] duration-150 ease-out hover:border-text-muted hover:bg-surface-hover active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        Use today’s date
      </button>
    </div>
  );
}

interface ErrorStateProps {
  readonly message: string;
}

function ErrorState({ message }: ErrorStateProps) {
  return (
    <div id={DATE_ERROR_ID} role="alert" className="border border-destructive/50 px-4 py-3 text-sm text-destructive">
      {message}
    </div>
  );
}

interface DetailCellProps {
  readonly label: string;
  readonly value: string;
  readonly sub?: string;
  readonly mono?: boolean;
  readonly prefix?: string;
}

function DetailCell({ label, value, sub, mono = false, prefix }: DetailCellProps) {
  return (
    <div className="group px-4 py-2.5">
      <p className="m-0 font-mono text-[0.7rem] tracking-[0.06em] text-text-muted uppercase">{label}</p>
      <div className="mt-0.5 flex items-center gap-1.5">
        {prefix && <span aria-hidden="true">{prefix}</span>}
        <span className={`text-sm text-text-heading ${mono ? 'font-mono tabular-nums' : ''}`}>{value}</span>
        {sub && <span className="text-xs text-text-muted">{sub}</span>}
        <CopyButton
          text={value}
          className="ml-auto opacity-70 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
        />
      </div>
    </div>
  );
}

interface ConversionCardsProps {
  readonly conversion: ConversionResult;
  readonly extras?: DateExtras;
}

function ConversionCards({ conversion, extras }: ConversionCardsProps) {
  return (
    <div role="status" className="space-y-4">
      {/* Holiday banner */}
      {extras?.holiday && (
        <div className="flex items-center gap-3 border border-destructive/50 px-4 py-2.5">
          <span className="text-base" aria-hidden="true">
            🎌
          </span>
          <div className="flex-1">
            <span className="text-sm font-medium text-destructive">{extras.holiday.nameEn}</span>
            <span className="ml-2 text-xs text-destructive/75">{extras.holiday.name}</span>
          </div>
          <CopyButton text={extras.holiday.nameEn} />
        </div>
      )}

      {/* Main card */}
      <div className="border border-line">
        {/* Hero: primary conversion */}
        <div className="border-b border-line px-4 py-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="m-0 text-2xl font-semibold text-text-heading">{conversion.japanese.formatted}</p>
              <p className="m-0 mt-1 font-mono text-sm text-text-muted tabular-nums">
                {conversion.japanese.formattedRomaji} · {conversion.western.iso}
              </p>
            </div>
            <CopyButton text={conversion.japanese.formatted} />
          </div>
        </div>

        {/* Detail grid */}
        <div className="grid grid-cols-2 divide-x divide-line">
          <DetailCell label="ISO" value={conversion.western.iso} mono />
          <DetailCell label="Romaji" value={conversion.japanese.formattedRomaji} mono />
        </div>
        <div className="grid grid-cols-2 divide-x divide-line border-t border-line">
          <DetailCell
            label="Era"
            value={`${conversion.japanese.era.nameRomaji} (${conversion.japanese.era.abbreviation})`}
            sub={conversion.japanese.era.name}
          />
          {extras ? (
            <DetailCell
              label="Zodiac"
              value={extras.zodiac.animalEn}
              sub={extras.zodiac.animal}
              prefix={extras.zodiac.emoji}
            />
          ) : (
            <div />
          )}
        </div>
        {extras?.weekday && extras.relative && (
          <div className="grid grid-cols-2 divide-x divide-line border-t border-line">
            <DetailCell label="Weekday" value={extras.weekday.en} sub={extras.weekday.jp} />
            <DetailCell label="Relative" value={extras.relative.label} sub={extras.relative.age} />
          </div>
        )}

        {/* Footer: star sign */}
        {extras?.starSign && (
          <div className="flex items-center gap-2 border-t border-line px-4 py-2.5 text-sm text-text-muted">
            <span aria-hidden="true">{extras.starSign.emoji}</span>
            <span>{extras.starSign.nameEn}</span>
            <span className="text-xs text-text-muted/75">{extras.starSign.name}</span>
          </div>
        )}
      </div>
    </div>
  );
}

interface AmbiguousResultsProps {
  readonly alternatives: ReadonlyArray<AlternativeResult>;
}

function AmbiguousResults({ alternatives }: AmbiguousResultsProps) {
  return (
    <div role="status" className="space-y-4">
      <div className="border border-line px-4 py-2.5 text-sm">
        <span className="font-medium text-text-heading">Multiple interpretations</span>
        <span className="ml-1 text-text-muted">— this input matches more than one era date</span>
      </div>

      {alternatives.map((alt) => (
        <div key={alt.label} className="border border-line">
          <div className="px-4 py-3">
            <p className="m-0 mb-1 text-xs text-text-muted">
              {alt.label}
              {alt.extras?.holiday && <span className="ml-2 text-destructive">🎌 {alt.extras.holiday.nameEn}</span>}
            </p>
            <p className="m-0 text-lg font-semibold text-text-heading">{alt.conversion.japanese.formatted}</p>
            <p className="m-0 mt-0.5 font-mono text-sm text-text-muted tabular-nums">
              {alt.conversion.japanese.formattedRomaji} · {alt.conversion.western.iso}
            </p>
          </div>
          {alt.extras && (
            <div className="flex gap-4 border-t border-line px-4 py-2 text-xs text-text-muted">
              <span>
                <span aria-hidden="true">{alt.extras.zodiac.emoji} </span>
                {alt.extras.zodiac.animalEn}
              </span>
              {alt.extras.starSign && (
                <span>
                  <span aria-hidden="true">{alt.extras.starSign.emoji} </span>
                  {alt.extras.starSign.nameEn}
                </span>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function EraReferenceSection() {
  return (
    <section className="mt-16">
      <h2 className="station-heading m-0 mb-4 text-xs font-semibold tracking-[0.14em] text-text-muted uppercase">
        Japanese Eras
      </h2>
      <div className="grid grid-cols-2 border-t border-line sm:grid-cols-3">
        {JAPANESE_ERAS.map((era) => (
          <div key={era.name} className="flex items-baseline gap-2.5 border-b border-line px-2 py-3">
            <span className="font-mono text-xs font-semibold text-link">{era.abbreviation}</span>
            <span className="text-sm font-medium text-text-heading">{era.nameRomaji}</span>
            <span className="text-xs text-text-muted">{era.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function ConversionExamplesSection({ onSelect }: { readonly onSelect: (value: string) => void }) {
  return (
    <section className="mt-16">
      <h2 className="station-heading m-0 mb-4 text-xs font-semibold tracking-[0.14em] text-text-muted uppercase">
        Examples
      </h2>
      <div className="overflow-x-auto border-t border-line">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="border-b border-line px-3 py-2 text-left font-mono text-xs font-medium text-text-muted uppercase">
                Input
              </th>
              <th className="border-b border-l border-line px-3 py-2 text-left font-mono text-xs font-medium text-text-muted uppercase">
                Japanese
              </th>
              <th className="border-b border-l border-line px-3 py-2 text-left font-mono text-xs font-medium text-text-muted uppercase">
                Western
              </th>
            </tr>
          </thead>
          <tbody>
            {CONVERSION_EXAMPLES.map((example) => (
              <tr key={example.input} className="transition-colors duration-150 hover:bg-surface-hover">
                <td className="border-b border-line p-0 text-text-heading">
                  <button
                    type="button"
                    onClick={() => onSelect(example.input)}
                    className="w-full px-3 py-2.5 text-left font-mono font-medium text-text-heading hover:text-link"
                  >
                    {example.input}
                  </button>
                </td>
                <td className="border-b border-l border-line px-3 py-2.5 text-text-muted">{example.japanese}</td>
                <td className="border-b border-l border-line px-3 py-2.5 font-mono text-text-muted tabular-nums">
                  {example.western}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
