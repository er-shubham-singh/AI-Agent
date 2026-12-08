'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { FilterChip } from './filter-bar';

export type FilterDrawerOption = {
  value: string;
  label: string;
};

export type FilterDrawerSection = {
  id: string;
  title: string;
  value: string;
  options: FilterDrawerOption[];
};

export type QuickFilterOption = {
  id: string;
  label: string;
};

/**
 * Horizontal touch-scrollable pill strip + removable active filter chips,
 * matching the filter UX on the public landing/use-case pages.
 */
export function FilterPillStrip({
  options,
  value,
  onChange,
  chips = [],
}: {
  options: QuickFilterOption[];
  value: string;
  onChange: (id: string) => void;
  chips?: FilterChip[];
}) {
  return (
    <div className="space-y-2">
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {options.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              className={cn(
                'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize whitespace-nowrap transition-all duration-200 active:scale-95',
                active
                  ? 'bg-brand-gradient shadow-brand text-white'
                  : 'glass-card text-muted-foreground hover:border-brand-1/35 hover:text-foreground',
              )}
            >
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {chips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={chip.onRemove}
              className="group inline-flex h-7 items-center gap-1.5 rounded-full border border-brand-1/25 bg-brand-soft px-2.5 text-[11px] font-medium text-brand-1 transition-colors hover:border-brand-1/40 hover:brightness-[0.97]"
            >
              <span className="capitalize">{chip.label}</span>
              <X className="size-3 opacity-60 transition-opacity group-hover:opacity-100" />
              <span className="sr-only">Remove this filter</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Glass "Filters" trigger + Reset button + portal bottom-sheet drawer
 * matching `InteractiveFilter` from the public pages.
 */
export function FilterDrawerTrigger({
  sections,
  search,
  searchPlaceholder = 'Search…',
  activeCount,
  onApply,
  onReset,
}: {
  sections: FilterDrawerSection[];
  search: string;
  searchPlaceholder?: string;
  activeCount: number;
  onApply: (values: Record<string, string>, search: string) => void;
  onReset: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [draftSearch, setDraftSearch] = useState(search);

  function syncDraftFromProps() {
    const initial: Record<string, string> = {};
    for (const section of sections) {
      initial[section.id] = section.value;
    }
    setDraftValues(initial);
    setDraftSearch(search);
  }

  function openSheet() {
    syncDraftFromProps();
    setOpen(true);
  }

  function handleCancel() {
    syncDraftFromProps();
    setOpen(false);
  }

  function handleClearDraft() {
    const cleared: Record<string, string> = {};
    for (const section of sections) {
      cleared[section.id] = 'all';
    }
    setDraftValues(cleared);
    setDraftSearch('');
  }

  function handleApply() {
    onApply(draftValues, draftSearch);
    setOpen(false);
  }

  const draftHasFilters =
    draftSearch.trim().length > 0 ||
    sections.some((section) => (draftValues[section.id] ?? 'all') !== 'all');

  useEffect(() => {
    if (!open) {
      delete document.documentElement.dataset.filterOpen;
      document.body.style.overflow = '';
      return;
    }

    document.documentElement.dataset.filterOpen = 'true';
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);

    return () => {
      delete document.documentElement.dataset.filterOpen;
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const sheet =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="fixed inset-0 z-[80] flex items-end justify-center"
          >
            <div
              onClick={handleCancel}
              aria-hidden
              className="animate-fade-in absolute inset-0 bg-black/55 backdrop-blur-[2px]"
            />

            <div className="animate-fade-up relative z-10 flex max-h-[78vh] min-h-[50vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border-t border-border bg-card text-card-foreground shadow-[0_-16px_50px_rgb(0_0_0/0.28)] sm:border-x">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-bold tracking-tight text-foreground">Filters</h3>
                  {draftHasFilters && (
                    <button
                      type="button"
                      onClick={handleClearDraft}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-muted/70 px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-brand-1/40 hover:text-foreground"
                    >
                      <RotateCcw className="size-3" />
                      Clear
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleCancel}
                  aria-label="Close filters"
                  className="flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="size-5" />
                </button>
              </div>

              <div className="flex-1 divide-y divide-border overflow-y-auto px-5">
                {sections.map((section) => {
                  const selected = draftValues[section.id] ?? 'all';
                  const activeOption = section.options.find((opt) => opt.value === selected);
                  return (
                    <div key={section.id} className="py-4">
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-sm font-semibold text-foreground">{section.title}</p>
                        <span className="text-[11px] font-medium capitalize text-muted-foreground">
                          {activeOption?.label ?? 'All'}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {section.options.map((opt) => {
                          const active = selected === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                setDraftValues((prev) => ({
                                  ...prev,
                                  [section.id]: opt.value,
                                }))
                              }
                              className={cn(
                                'inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium capitalize transition-all active:scale-95',
                                active
                                  ? 'border-brand-1 bg-brand-soft text-brand-1 shadow-xs'
                                  : 'border-border bg-background text-foreground/80 hover:border-brand-1/40 hover:text-foreground',
                              )}
                            >
                              {active && <Check className="size-3.5 shrink-0" />}
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                <div className="py-4">
                  <label
                    htmlFor="table-sheet-filter-search"
                    className="mb-2.5 block text-sm font-semibold text-foreground"
                  >
                    Keyword
                  </label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="table-sheet-filter-search"
                      type="text"
                      value={draftSearch}
                      onChange={(e) => setDraftSearch(e.target.value)}
                      placeholder={searchPlaceholder}
                      className="h-10 w-full rounded-xl border border-input bg-background pr-9 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand-1 focus:ring-2 focus:ring-brand-1/20 focus:outline-none"
                    />
                    {draftSearch && (
                      <button
                        type="button"
                        onClick={() => setDraftSearch('')}
                        aria-label="Clear keyword"
                        className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:text-foreground"
                      >
                        <X className="size-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 border-t border-border bg-card px-5 py-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleCancel}
                  className="h-11 flex-1 rounded-xl text-sm font-semibold"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleApply}
                  className="btn-sheen bg-brand-gradient shadow-brand h-11 flex-1 rounded-xl text-sm font-semibold text-white transition-all hover:brightness-110 active:scale-95"
                >
                  Apply Filter
                </Button>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      {activeCount > 0 && (
        <button
          type="button"
          onClick={() => {
            onReset();
            setOpen(false);
          }}
          className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-full border border-border/80 bg-background/70 px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-brand-1/35 hover:text-foreground"
        >
          <RotateCcw className="size-3" />
          Reset
        </button>
      )}

      <button
        type="button"
        onClick={() => (open ? handleCancel() : openSheet())}
        aria-expanded={open}
        className={cn(
          'glass-card inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-semibold transition-all active:scale-95',
          open || activeCount > 0
            ? 'border-brand-1/40 bg-brand-soft/75 text-brand-1'
            : 'text-foreground hover:border-brand-1/35',
        )}
      >
        <SlidersHorizontal className="size-3.5" />
        <span>Filters</span>
        {activeCount > 0 && (
          <span className="bg-brand-gradient flex size-4.5 items-center justify-center rounded-full text-[10px] font-bold text-white">
            {activeCount}
          </span>
        )}
        <ChevronDown
          className={cn('size-3.5 transition-transform duration-200', open && 'rotate-180')}
        />
      </button>

      {sheet}
    </>
  );
}
