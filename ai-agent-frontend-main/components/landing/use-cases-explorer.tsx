'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import {
  AnimatedAuditIcon,
  AnimatedInboxIcon,
  AnimatedReceiptIcon,
  AnimatedScanIcon,
  AnimatedShieldIcon,
  AnimatedWarehouseIcon,
} from '@/components/landing/animated-icons';
import { InteractiveFilter } from '@/components/landing/interactive-filter';
import { Tilt3D } from '@/components/landing/tilt-3d';
import { Button } from '@/components/ui/button';
import { useCasesData } from '@/lib/marketing-data';

const useCaseIconMap = {
  'warehouse-support': AnimatedWarehouseIcon,
  'billing-refunds': AnimatedReceiptIcon,
  'document-intake': AnimatedScanIcon,
  'priority-triage': AnimatedInboxIcon,
  'compliance-review': AnimatedShieldIcon,
  'batch-audit': AnimatedAuditIcon,
} as const;

const categoryOptions = [
  { id: 'all', label: 'All Use Cases', count: useCasesData.length },
  {
    id: 'warehouse',
    label: 'Warehouse Ops',
    count: useCasesData.filter((u) => u.category === 'warehouse').length,
  },
  {
    id: 'billing',
    label: 'Billing & Refunds',
    count: useCasesData.filter((u) => u.category === 'billing').length,
  },
  {
    id: 'extraction',
    label: 'Document Intake',
    count: useCasesData.filter((u) => u.category === 'extraction').length,
  },
  {
    id: 'support',
    label: 'Support Triage',
    count: useCasesData.filter((u) => u.category === 'support').length,
  },
];

const allTools = Array.from(new Set(useCasesData.flatMap((u) => u.chips))).sort();

export function UseCasesExplorer() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [tool, setTool] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return useCasesData.filter((item) => {
      const matchCat = category === 'all' || item.category === category;
      const matchTool = !tool || item.chips.includes(tool);
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.text.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.chips.some((c) => c.toLowerCase().includes(q));
      return matchCat && matchTool && matchQuery;
    });
  }, [search, category, tool]);

  function resetAll() {
    setSearch('');
    setCategory('all');
    setTool(null);
  }

  return (
    <div className="space-y-8">
      <InteractiveFilter
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search playbooks or tools (e.g. refund_api)..."
        categories={categoryOptions}
        selectedCategory={category}
        onCategoryChange={setCategory}
        secondaryLabel="Filter by agent tool"
        secondaryOptions={allTools}
        selectedSecondary={tool}
        onSecondaryChange={setTool}
        resultCount={filtered.length}
        totalCount={useCasesData.length}
        onReset={resetAll}
      />

      {filtered.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((useCase) => {
            const Icon =
              useCaseIconMap[useCase.id as keyof typeof useCaseIconMap] ?? useCase.icon;
            return (
            <Tilt3D key={useCase.id} intensity={6} className="h-full rounded-2xl">
              <div className="glass-card group relative flex h-full flex-col overflow-hidden rounded-2xl p-6">
                <span
                  aria-hidden
                  className="bg-brand-gradient pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-60 transition-opacity duration-300 group-hover:opacity-100"
                />
                <div className="depth-3d-md flex items-center justify-between gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand-1 ring-1 ring-brand-1/20">
                    <Icon className="size-5" />
                  </span>
                  <span className="rounded-full border border-brand-1/20 bg-brand-soft/60 px-2.5 py-0.5 text-[10px] font-semibold text-brand-1">
                    {useCase.categoryLabel}
                  </span>
                </div>

                <h3 className="depth-3d-md mt-4 text-lg font-semibold">{useCase.title}</h3>
                <p className="depth-3d-sm mt-2 text-sm leading-relaxed text-muted-foreground">
                  {useCase.text}
                </p>

                <p className="depth-3d-sm mt-3 flex items-start gap-1.5 rounded-xl border border-border/70 bg-muted/40 p-2.5 text-xs text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-brand-1" />
                  <span>{useCase.outcome}</span>
                </p>

                <div className="depth-3d-sm mt-auto flex flex-wrap gap-1.5 border-t border-border/70 pt-4">
                  {useCase.chips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setTool(tool === chip ? null : chip)}
                      className={
                        tool === chip
                          ? 'bg-brand-gradient rounded-full px-2.5 py-0.5 font-mono text-[11px] text-white shadow-xs'
                          : 'rounded-full border border-border/70 bg-muted/60 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-brand-1/35 hover:text-foreground'
                      }
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            </Tilt3D>
            );
          })}
        </div>
      ) : (
        <div className="glass-card rounded-3xl p-10 text-center">
          <p className="text-base font-semibold">No matching playbooks found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try clearing your search or selecting a different category or tool filter.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={resetAll}
            className="mt-4 rounded-full"
          >
            <RotateCcw className="size-3.5" />
            Reset filters
          </Button>
        </div>
      )}
    </div>
  );
}
