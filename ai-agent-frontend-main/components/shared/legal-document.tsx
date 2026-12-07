import type { ReactNode } from 'react';

export type LegalBlock =
  | { type: 'p'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] };

export type LegalSection = {
  id: string;
  title: string;
  blocks: LegalBlock[];
};

/**
 * The layout for the terms and privacy pages: a title, a table of contents and
 * a set of numbered sections. The typography is set here rather than with a
 * plugin, so it matches the rest of the app.
 */
export function LegalDocument({
  title,
  updated,
  intro,
  sections,
  footer,
}: {
  title: string;
  updated: string;
  intro: ReactNode;
  sections: LegalSection[];
  footer?: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-14 pb-24 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">Last updated: {updated}</p>

      <div className="mt-6 text-base leading-relaxed text-muted-foreground">{intro}</div>

      <nav aria-label="On this page" className="mt-10 rounded-xl border bg-muted/30 p-4">
        <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          On this page
        </p>
        <ol className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
          {sections.map((section, index) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {index + 1}. {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-12 space-y-10">
        {sections.map((section, index) => (
          <section key={section.id} id={section.id} className="scroll-mt-20">
            <h2 className="text-xl font-semibold tracking-tight">
              <span className="text-muted-foreground">{index + 1}.</span> {section.title}
            </h2>
            <div className="mt-3 space-y-4">
              {section.blocks.map((block, blockIndex) => (
                <Block key={blockIndex} block={block} />
              ))}
            </div>
          </section>
        ))}
      </div>

      {footer && <div className="mt-12 border-t pt-8 text-sm text-muted-foreground">{footer}</div>}
    </main>
  );
}

function Block({ block }: { block: LegalBlock }) {
  if (block.type === 'h3') {
    return <h3 className="pt-1 text-base font-semibold text-foreground">{block.text}</h3>;
  }

  if (block.type === 'ul') {
    return (
      <ul className="list-disc space-y-1.5 pl-5 marker:text-muted-foreground/60">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }

  if (block.type === 'ol') {
    return (
      <ol className="list-decimal space-y-1.5 pl-5 marker:text-muted-foreground/60">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    );
  }

  return <p>{block.text}</p>;
}
