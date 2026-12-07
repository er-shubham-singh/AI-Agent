'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface FilterOption {
  id: string;
  label: string;
  count?: number;
}

interface InteractiveFilterProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  categories: FilterOption[];
  selectedCategory: string;
  onCategoryChange: (id: string) => void;
  secondaryLabel?: string;
  secondaryOptions?: string[];
  selectedSecondary?: string | null;
  onSecondaryChange?: (value: string | null) => void;
  resultCount: number;
  totalCount: number;
  onReset: () => void;
}

/**
 * Responsive filter bar + solid high-contrast bottom-sheet filter drawer:
 * - Renders via a portal on document.body so it is never clipped by parent containers.
 * - Opens from bottom to ~65-75% of screen with Close (X), Clear, Cancel, and Apply.
 * - Hides mobile bottom nav and footer while open.
 */
export function InteractiveFilter({
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  categories,
  selectedCategory,
  onCategoryChange,
  secondaryLabel = 'Agent Tools',
  secondaryOptions,
  selectedSecondary,
  onSecondaryChange,
  resultCount,
  totalCount,
  onReset,
}: InteractiveFilterProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draftSearch, setDraftSearch] = useState(search);
  const [draftCategory, setDraftCategory] = useState(selectedCategory);
  const [draftSecondary, setDraftSecondary] = useState<string | null>(selectedSecondary ?? null);

  const activeCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedSecondary ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const draftHasFilters =
    draftCategory !== 'all' || draftSecondary !== null || draftSearch.trim().length > 0;

  function openSheet() {
    setDraftSearch(search);
    setDraftCategory(selectedCategory);
    setDraftSecondary(selectedSecondary ?? null);
    setFiltersOpen(true);
  }

  function handleCancel() {
    setDraftSearch(search);
    setDraftCategory(selectedCategory);
    setDraftSecondary(selectedSecondary ?? null);
    setFiltersOpen(false);
  }

  function handleApply() {
    onSearchChange(draftSearch);
    onCategoryChange(draftCategory);
    onSecondaryChange?.(draftSecondary);
    setFiltersOpen(false);
  }

  function handleClearDraft() {
    setDraftSearch('');
    setDraftCategory('all');
    setDraftSecondary(null);
  }

  function handleResetAndClose() {
    handleClearDraft();
    onReset();
    setFiltersOpen(false);
  }

  useEffect(() => {
    if (!filtersOpen) {
      delete document.documentElement.dataset.filterOpen;
      document.body.style.overflow = '';
      return;
    }

    document.documentElement.dataset.filterOpen = 'true';
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setFiltersOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);

    return () => {
      delete document.documentElement.dataset.filterOpen;
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [filtersOpen]);

  const filterSheet =
    filtersOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="fixed inset-0 z-[80] flex items-end justify-center"
          >
            {/* Dark dimmed backdrop */}
            <div
              onClick={handleCancel}
              aria-hidden
              className="animate-fade-in absolute inset-0 bg-black/55 backdrop-blur-[2px]"
            />

            {/* Solid, crisp bottom-to-half-screen drawer */}
            <div className="animate-fade-up relative z-10 flex max-h-[75vh] min-h-[50vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border-t border-border bg-card text-card-foreground shadow-[0_-16px_50px_rgb(0_0_0/0.28)] sm:border-x">
              {/* Header */}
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

              {/* Scrollable filter sections separated cleanly */}
              <div className="flex-1 divide-y divide-border overflow-y-auto px-5">
                {/* Categories section */}
                <div className="py-4">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-semibold text-foreground">Categories</p>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {draftCategory === 'all'
                        ? 'All selected'
                        : categories.find((c) => c.id === draftCategory)?.label}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => {
                      const active = draftCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setDraftCategory(cat.id)}
                          className={cn(
                            'inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all active:scale-95',
                            active
                              ? 'border-brand-1 bg-brand-soft text-brand-1 shadow-xs'
                              : 'border-border bg-background text-foreground/80 hover:border-brand-1/40 hover:text-foreground',
                          )}
                        >
                          {active && <Check className="size-3.5 shrink-0" />}
                          <span>{cat.label}</span>
                          {typeof cat.count === 'number' && (
                            <span
                              className={cn(
                                'rounded-full px-1.5 py-0.5 text-[10px] tabular-nums',
                                active
                                  ? 'bg-brand-1/15 text-brand-1'
                                  : 'bg-muted text-muted-foreground',
                              )}
                            >
                              {cat.count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Secondary tool options section (if provided) */}
                {secondaryOptions && secondaryOptions.length > 0 && onSecondaryChange && (
                  <div className="py-4">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-sm font-semibold text-foreground">{secondaryLabel}</p>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {draftSecondary ?? 'Any tool'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setDraftSecondary(null)}
                        className={cn(
                          'cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition-all active:scale-95',
                          draftSecondary === null
                            ? 'border-brand-1 bg-brand-soft text-brand-1'
                            : 'border-border bg-background text-foreground/80 hover:border-brand-1/40',
                        )}
                      >
                        Any tool
                      </button>
                      {secondaryOptions.map((opt) => {
                        const active = draftSecondary === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setDraftSecondary(active ? null : opt)}
                            className={cn(
                              'cursor-pointer rounded-xl border px-3 py-1.5 font-mono text-xs transition-all active:scale-95',
                              active
                                ? 'bg-brand-gradient border-transparent text-white shadow-xs'
                                : 'border-border bg-background text-foreground/80 hover:border-brand-1/40',
                            )}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Keyword filter input */}
                <div className="py-4">
                  <label
                    htmlFor="sheet-filter-search"
                    className="mb-2.5 block text-sm font-semibold text-foreground"
                  >
                    Keyword
                  </label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="sheet-filter-search"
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

              {/* Sticky Footer Action Buttons: Cancel + Apply Filter */}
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
    <div className="space-y-3">
      {/* Top bar: Search + Clickable Filter toggle */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-brand-1" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="glass-card h-10 w-full rounded-full pr-9 pl-10 text-xs text-foreground placeholder:text-muted-foreground focus:border-brand-1/50 focus:ring-2 focus:ring-brand-1/20 focus:outline-none sm:text-sm"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <span className="text-xs text-muted-foreground tabular-nums">
            Showing <span className="font-semibold text-foreground">{resultCount}</span> of{' '}
            {totalCount}
          </span>

          {activeCount > 0 && (
            <button
              type="button"
              onClick={handleResetAndClose}
              className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-full border border-border/80 bg-background/70 px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-brand-1/35 hover:text-foreground"
            >
              <RotateCcw className="size-3" />
              Reset
            </button>
          )}

          <button
            type="button"
            onClick={() => (filtersOpen ? handleCancel() : openSheet())}
            aria-expanded={filtersOpen}
            className={cn(
              'glass-card inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-semibold transition-all active:scale-95',
              filtersOpen || activeCount > 0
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
              className={cn(
                'size-3.5 transition-transform duration-200',
                filtersOpen && 'rotate-180',
              )}
            />
          </button>
        </div>
      </div>

      {/* Quick horizontal pill bar (always accessible, touch-scrollable on mobile) */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryChange(cat.id)}
              className={cn(
                'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-200 active:scale-95',
                active
                  ? 'bg-brand-gradient shadow-brand text-white'
                  : 'glass-card text-muted-foreground hover:border-brand-1/35 hover:text-foreground',
              )}
            >
              <span>{cat.label}</span>
              {typeof cat.count === 'number' && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[10px] tabular-nums',
                    active ? 'bg-white/20 text-white' : 'bg-muted text-muted-foreground',
                  )}
                >
                  {cat.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {filterSheet}
    </div>
  );
}
