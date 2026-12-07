'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import { AnimatedMailIcon } from '@/components/landing/animated-icons';
import { SectionHeading } from '@/components/landing/section-heading';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { SUPPORT_EMAIL, supportMailto } from '@/lib/contact';
import { getErrorMessage } from '@/lib/errors';

export default function ContactPage() {
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setLoading(true);
    try {
      await api.post('/contact', data);
      toast.success("Message sent. We'll get back to you soon.");
      form.reset();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not send your message. Please try again.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="hero-glow relative overflow-hidden px-4 py-12 sm:px-6 sm:py-16">
      <div
        aria-hidden
        className="bg-grid mask-fade-b pointer-events-none absolute inset-0 -z-10"
      />
      <div className="mx-auto max-w-xl">
        <SectionHeading
          eyebrow="Contact"
          title="Message us"
          description="Questions, feedback, or a problem? Send us a note and our team will reply."
        />

        <div className="glass-card mt-8 flex items-start gap-3 rounded-2xl border border-brand-1/20 p-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-1">
            <AnimatedMailIcon className="size-4.5" />
          </span>
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Prefer email?</span> Write to us directly
            at{' '}
            <a
              href={supportMailto('Message from the contact form')}
              className="font-medium text-brand-1 underline underline-offset-2 hover:brightness-110"
            >
              {SUPPORT_EMAIL}
            </a>
            . We usually reply within one working day.
          </p>
        </div>

        <form onSubmit={onSubmit} className="glass-card mt-6 space-y-4 rounded-3xl p-6 sm:p-8">
          <div className="space-y-1.5">
            <Label htmlFor="contact-name" className="text-xs font-medium text-muted-foreground">
              Your name
            </Label>
            <Input
              id="contact-name"
              name="name"
              required
              maxLength={80}
              placeholder="Your name"
              className="h-10 bg-background/70"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="contact-email" className="text-xs font-medium text-muted-foreground">
              Your email
            </Label>
            <Input
              id="contact-email"
              name="email"
              type="email"
              required
              placeholder="Your email"
              className="h-10 bg-background/70"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="contact-subject" className="text-xs font-medium text-muted-foreground">
              Subject
            </Label>
            <Input
              id="contact-subject"
              name="subject"
              required
              maxLength={120}
              placeholder="Subject"
              className="h-10 bg-background/70"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="contact-message" className="text-xs font-medium text-muted-foreground">
              Your message
            </Label>
            <Textarea
              id="contact-message"
              name="message"
              required
              minLength={10}
              maxLength={2000}
              rows={5}
              placeholder="Your message"
              className="bg-background/70"
            />
          </div>
          {/* Spam trap: real users never see or fill this */}
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" />
          <Button
            type="submit"
            disabled={loading}
            className="btn-sheen bg-brand-gradient shadow-brand h-11 w-full rounded-full text-sm font-medium text-white transition-all hover:brightness-110 active:scale-95"
          >
            <Send className="size-4" />
            {loading ? 'Sending…' : 'Send message'}
          </Button>
        </form>
      </div>
    </main>
  );
}
