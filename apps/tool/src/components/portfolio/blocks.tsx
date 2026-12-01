import type { ReactNode } from 'react';

interface HeroProps {
  readonly heading: string;
  readonly children: ReactNode;
}

export function Hero({ heading, children }: HeroProps) {
  return (
    <section className="pt-14 sm:pt-20">
      <h1 className="m-0 mb-4 text-[1.875rem] leading-[1.18] font-semibold tracking-[-0.02em] text-text-heading sm:text-[2.25rem]">
        {heading}
      </h1>
      <div className="flex max-w-[54ch] flex-col gap-3 text-[1.0625rem] leading-[1.65] text-text">{children}</div>
    </section>
  );
}

interface SectionProps {
  readonly id: string;
  readonly title: string;
  readonly children: ReactNode;
}

export function Section({ id, title, children }: SectionProps) {
  return (
    <section id={id} className="mt-16 sm:mt-20">
      <h2 className="station-heading m-0 mb-5 text-xs font-semibold tracking-[0.14em] text-text-muted uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

interface TimelineItemProps {
  readonly period: string;
  readonly title: string;
  readonly org: string;
  readonly place: string;
  readonly current?: boolean;
  readonly details?: readonly string[];
}

export function TimelineItem({ period, title, org, place, current = false, details }: TimelineItemProps) {
  return (
    <li className="group relative grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-4 pb-8 last:pb-0 sm:grid-cols-[7.5rem_1.25rem_minmax(0,1fr)]">
      {/* Desktop period + location */}
      <div className="hidden pt-0.5 text-right sm:block">
        <div className="font-mono text-xs text-text-muted tabular-nums">{period}</div>
        <div className="mt-0.5 text-xs text-text-muted/75">{place}</div>
      </div>

      {/* Transit line rail + station node */}
      <div className="relative flex justify-center" aria-hidden="true">
        <span className="absolute top-3 bottom-0 w-px bg-line group-last:hidden" />
        <span
          className={
            current
              ? 'relative z-10 mt-1.5 size-2.5 rounded-full border-2 border-signal bg-bg'
              : 'relative z-10 mt-1.5 size-2 rounded-full border border-text-muted/60 bg-bg transition-colors duration-150 group-hover:border-text-heading'
          }
        />
      </div>

      {/* Role content */}
      <div className="min-w-0">
        <div className="mb-1 flex items-baseline gap-2 font-mono text-xs text-text-muted tabular-nums sm:hidden">
          <span>{period}</span>
          {place !== '—' && <span>· {place}</span>}
        </div>
        <h3 className="m-0 text-[1rem] leading-snug font-semibold text-text-heading">
          {title}
          <span className="font-normal text-text-muted">&nbsp;· {org}</span>
        </h3>
        {details && (
          <ul className="mt-2 mb-0 list-none space-y-1.5 p-0 text-[0.9375rem] leading-[1.6] text-text-muted">
            {details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

interface ProjectCardProps {
  readonly title: string;
  readonly description: string;
  readonly href: string;
}

export function ProjectCard({ title, description, href }: ProjectCardProps) {
  return (
    <li className="border-b border-line">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${title} on GitHub (opens in a new tab)`}
        className="group flex h-full flex-col gap-1.5 px-1 py-4 text-text transition-colors duration-150 ease-out hover:bg-surface-hover hover:no-underline motion-reduce:transition-none sm:px-3 sm:py-5"
      >
        <span className="flex items-baseline justify-between gap-4 text-[1rem] font-semibold text-text-heading">
          {title}
          <span
            aria-hidden="true"
            className="font-mono text-sm text-link transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-0"
          >
            ↗
          </span>
        </span>
        <span className="text-sm leading-relaxed text-text-muted">{description}</span>
      </a>
    </li>
  );
}

interface SkillGroupProps {
  readonly label: string;
  readonly skills: readonly string[];
}

export function SkillGroup({ label, skills }: SkillGroupProps) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-line py-3.5 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:items-baseline sm:gap-4">
      <dt className="font-mono text-xs tracking-[0.06em] text-text-muted uppercase">{label}</dt>
      {/* The non-breaking space keeps each separator on the same line as the skill before it. */}
      <dd className="m-0 text-[0.9375rem] text-text-heading">{skills.join(' · ')}</dd>
    </div>
  );
}
