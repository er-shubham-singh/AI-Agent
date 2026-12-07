'use client';

import { useState } from 'react';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { toast } from 'sonner';
import { AnimatedMailIcon, AnimatedTimerIcon } from '@/components/landing/animated-icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { SUPPORT_EMAIL, supportMailto } from '@/lib/contact';
import { getErrorMessage } from '@/lib/errors';

/** Standalone query card below the landing page's final CTA, backed by POST /contact. */
export function QueryBox() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    setLoading(true);
    setSent(false);
    setErrorMessage(null);

    try {
      await api.post('/contact', data);
      toast.success("Query sent. We'll get back to you soon.");
      setSent(true);
      form.reset();
    } catch (error) {
      const msg = getErrorMessage(error, 'Could not send your query. Please try again.');
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass-card relative overflow-hidden rounded-3xl p-8 shadow-md sm:p-12">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-brand-soft opacity-45 blur-3xl"
      />
      <div className="relative grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-12">
        <div>
          <span className="bg-brand-gradient shadow-brand flex size-11 items-center justify-center rounded-2xl text-white">
            <AnimatedMailIcon className="size-5" />
          </span>
          <p className="mt-4 text-xs font-semibold tracking-[0.16em] text-brand-1 uppercase">
            Questions
          </p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl">
            Have a question? Send us a query
          </h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            Ask about agent workflows, human approval gates, role permissions, or onboarding your
            team.
          </p>

          <div className="mt-6 space-y-2.5">
            <a
              href={supportMailto('Query from Nexora.ai')}
              className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-background/70 px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-brand-1/35 hover:bg-accent/50"
            >
              <Mail className="size-3.5 shrink-0 text-brand-1" />
              {SUPPORT_EMAIL}
            </a>
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <AnimatedTimerIcon className="size-4 shrink-0 text-brand-1" />
              We usually reply within one working day.
            </p>
          </div>
        </div>

        <form
          onSubmit={onSubmit}
          className="space-y-4 rounded-2xl border border-border/80 bg-background/60 p-5 sm:p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="query-name" className="text-xs font-medium text-muted-foreground">
                Your name
              </Label>
              <Input
                id="query-name"
                name="name"
                required
                maxLength={80}
                placeholder="Priya Sharma"
                className="h-10 bg-card/70 px-3"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="query-email" className="text-xs font-medium text-muted-foreground">
                Work email
              </Label>
              <Input
                id="query-email"
                name="email"
                type="email"
                required
                placeholder="you@company.com"
                className="h-10 bg-card/70 px-3"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="query-subject" className="text-xs font-medium text-muted-foreground">
              Subject
            </Label>
            <Input
              id="query-subject"
              name="subject"
              required
              maxLength={120}
              placeholder="What can we help you with?"
              className="h-10 bg-card/70 px-3"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="query-message" className="text-xs font-medium text-muted-foreground">
              Your query
            </Label>
            <Textarea
              id="query-message"
              name="message"
              required
              minLength={10}
              maxLength={2000}
              rows={3}
              placeholder="Tell us about your support queue, workflows, or compliance questions..."
              className="min-h-24 resize-y bg-card/70 px-3 py-2.5"
            />
          </div>

          {/* Spam trap: real users never see or fill this */}
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" />

          {sent && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300"
            >
              <CheckCircle2 className="size-4 shrink-0" />
              Query sent. We usually reply within one working day.
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {errorMessage}
            </div>
          )}

          <div className="flex justify-end pt-1">
            <Button
              type="submit"
              disabled={loading}
              className="btn-sheen bg-brand-gradient shadow-brand h-10 w-full rounded-full px-6 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:brightness-110 active:scale-95 sm:w-auto"
            >
              <Send className="size-3.5" />
              {loading ? 'Sending…' : 'Send query'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
