interface FaqItem {
  readonly question: string;
  readonly answer: string;
}

interface ToolFaqSectionProps {
  readonly items: ReadonlyArray<FaqItem>;
}

export function ToolFaqSection({ items }: ToolFaqSectionProps) {
  return (
    <section className="mt-16">
      <h2 className="station-heading m-0 mb-4 text-xs font-semibold tracking-[0.14em] text-text-muted uppercase">
        FAQ
      </h2>
      <dl className="m-0 border-t border-line">
        {items.map((item) => (
          <div key={item.question} className="border-b border-line py-4">
            <dt className="text-[0.9375rem] font-semibold text-text-heading">{item.question}</dt>
            <dd className="m-0 mt-1.5 text-sm leading-relaxed text-text-muted">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
