'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, RotateCcw } from 'lucide-react';
import { InteractiveFilter } from '@/components/landing/interactive-filter';
import { Button } from '@/components/ui/button';
import { faqsData } from '@/lib/marketing-data';

const categories = [
  { id: 'all', label: 'All Topics', count: faqsData.length },
  ...(['Platform', 'Access & Roles', 'Safety & Approvals', 'Extraction'] as const).map((cat) => ({
    id: cat,
    label: cat,
    count: faqsData.filter((f) => f.category === cat).length,
  })),
];

export function FaqExplorer() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqsData.filter((item) => {
      const matchCat = category === 'all' || item.category === category;
      const matchQuery =
        !q ||
        item.q.toLowerCase().includes(q) ||
        item.a.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [search, category]);

  function resetAll() {
    setSearch('');
    setCategory('all');
  }

  return (
    <div className="space-y-6">
      <InteractiveFilter
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search questions..."
        categories={categories}
        selectedCategory={category}
        onCategoryChange={setCategory}
        resultCount={filtered.length}
        totalCount={faqsData.length}
        onReset={resetAll}
      />

      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((f) => (
            <details
              key={f.q}
              className="glass-card group rounded-2xl px-5 py-4 transition-all open:border-brand-1/35"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
                <div className="space-y-1">
                  <span className="inline-block rounded-full border border-brand-1/20 bg-brand-soft/60 px-2 py-0.5 text-[10px] font-semibold text-brand-1">
                    {f.category}
                  </span>
                  <p className="text-sm font-semibold text-foreground sm:text-base">{f.q}</p>
                </div>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-soft/70 text-brand-1 transition-transform duration-300 group-open:rotate-180">
                  <ChevronDown className="size-4" />
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      ) : (
        <div className="glass-card rounded-3xl p-10 text-center">
          <p className="text-base font-semibold">No questions match your filter</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Clear your search or choose another topic above.
          </p>
          <Button type="button" variant="outline" onClick={resetAll} className="mt-4 rounded-full">
            <RotateCcw className="size-3.5" />
            Reset filters
          </Button>
        </div>
      )}
    </div>
  );
}
