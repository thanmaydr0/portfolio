'use client';

import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
  Send,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import type { Profile } from '@/content/schemas';
import { Chip, HudPanel, NeonButton, SectionHeader } from '@/components/ui';
import { Reveal } from '@/components/motion';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/lib/motion';
import { createContactProvider, type ContactProvider } from './contactProvider';
import {
  checkSpamTraps,
  validateContactFields,
  type ContactFieldErrors,
  type ContactFormValues,
} from './contactSchema';

interface ContactSectionProps {
  profile: Profile;
  providerOverride?: ContactProvider;
  minElapsedMsOverride?: number;
}

export function ContactSection({
  profile,
  providerOverride,
  minElapsedMsOverride,
}: ContactSectionProps) {
  const { reducedMotion } = usePerformanceTier();
  const provider = useMemo(
    () =>
      providerOverride ??
      createContactProvider({
        preferredProvider: profile.contact.contactFormProvider,
        recipientEmail: profile.contact.email,
      }),
    [providerOverride, profile.contact.contactFormProvider, profile.contact.email],
  );

  const schedulingUrl = process.env.NEXT_PUBLIC_SCHEDULING_URL?.trim() || null;

  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    message: '',
  });
  const [honeypot, setHoneypot] = useState('');
  const [touched, setTouched] = useState<Record<keyof ContactFormValues, boolean>>({
    name: false,
    email: false,
    message: false,
  });
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [status, setStatus] = useState<
    | { state: 'idle' }
    | { state: 'sending' }
    | { state: 'success'; detail: string; mailtoUrl?: string }
    | { state: 'error'; detail: string }
  >({ state: 'idle' });
  const [copiedEmail, setCopiedEmail] = useState(false);

  const mountedAtRef = useRef<number | null>(null);
  useEffect(() => {
    mountedAtRef.current = Date.now();
  }, []);

  const updateField = (key: keyof ContactFormValues, val: string) => {
    const next = { ...values, [key]: val };
    setValues(next);
    if (touched[key]) {
      setFieldErrors(validateContactFields(next));
    }
  };

  const handleBlur = (key: keyof ContactFormValues) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
    setFieldErrors(validateContactFields(values));
  };

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(profile.contact.email);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied && typeof document !== 'undefined') {
      const ta = document.createElement('textarea');
      ta.value = profile.contact.email;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      document.body.removeChild(ta);
    }

    if (copied) {
      setCopiedEmail(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 1800);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, message: true });

    const errs = validateContactFields(values);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setStatus({ state: 'error', detail: 'VALIDATION_ERR // Fix highlighted fields before transmitting.' });
      return;
    }

    const elapsedMs = mountedAtRef.current === null ? 0 : Date.now() - mountedAtRef.current;
    const trap = checkSpamTraps({
      honeypot,
      elapsedMs,
      minElapsedMs: minElapsedMsOverride,
    });
    if (!trap.ok) {
      setStatus({ state: 'error', detail: trap.message });
      return;
    }

    setStatus({ state: 'sending' });
    try {
      const res = await provider.send(values);
      if (res.ok) {
        setStatus({ state: 'success', detail: res.detail, mailtoUrl: res.mailtoUrl });
      } else {
        setStatus({ state: 'error', detail: res.detail });
      }
    } catch {
      setStatus({
        state: 'error',
        detail: 'NETWORK_FAULT // Unable to reach endpoint. Use Copy Email directly.',
      });
    }
  };

  const resetForm = () => {
    setValues({ name: '', email: '', message: '' });
    setTouched({ name: false, email: false, message: false });
    setFieldErrors({});
    setStatus({ state: 'idle' });
    mountedAtRef.current = Date.now();
  };

  return (
    <section id="contact" className="scroll-mt-24 space-y-8">
      <Reveal>
        <SectionHeader
          index="06"
          codename="ESTABLISH UPLINK"
          subtitle="Contact"
          description={profile.purpose.primaryAction}
        />

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.9fr)]">
          {/* Terminal Form */}
          <HudPanel
            title="UPLINK // TERMINAL_DISPATCH"
            telemetry={`PROVIDER: ${provider.kind.toUpperCase()}`}
            className="min-w-0"
          >
            {status.state === 'success' ? (
              <motion.div
                role="status"
                aria-live="polite"
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reducedMotion ? 0 : MOTION_DURATIONS.normal, ease: MOTION_EASINGS.hud }}
                className="space-y-4 border border-emerald-500/40 bg-emerald-500/10 p-5 font-mono"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <span>UPLINK_TRANSMITTED // 200_OK</span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-primary)]">{status.detail}</p>
                <div className="flex flex-wrap gap-3">
                  {status.mailtoUrl && (
                    <a href={status.mailtoUrl}>
                      <NeonButton size="sm">
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        Launch Mail Client
                      </NeonButton>
                    </a>
                  )}
                  <NeonButton size="sm" variant="ghost" onClick={resetForm}>
                    Send Another Packet
                  </NeonButton>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4 font-mono">
                {/* Accessible Honeypot Trap */}
                <div aria-hidden="true" className="sr-only">
                  <label htmlFor="contact-company-website">Leave empty</label>
                  <input
                    id="contact-company-website"
                    name="company_website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-[11px] tracking-wider text-[var(--accent-primary)] uppercase"
                  >
                    &gt; SENDER_NAME
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={values.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    onBlur={() => handleBlur('name')}
                    aria-invalid={Boolean(touched.name && fieldErrors.name)}
                    aria-describedby={touched.name && fieldErrors.name ? 'err-name' : undefined}
                    placeholder="Your name or team"
                    className="mt-1.5 w-full border border-[var(--border-subtle)] bg-[var(--bg-void)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/55 focus:border-[var(--accent-primary)] focus:outline-none sm:text-xs"
                  />
                  {touched.name && fieldErrors.name && (
                    <p id="err-name" className="mt-1 text-[11px] text-[var(--danger)]">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[11px] tracking-wider text-[var(--accent-primary)] uppercase"
                  >
                    &gt; RETURN_ADDRESS (EMAIL)
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={values.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    onBlur={() => handleBlur('email')}
                    aria-invalid={Boolean(touched.email && fieldErrors.email)}
                    aria-describedby={touched.email && fieldErrors.email ? 'err-email' : undefined}
                    placeholder="recruiter@company.com"
                    className="mt-1.5 w-full border border-[var(--border-subtle)] bg-[var(--bg-void)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/55 focus:border-[var(--accent-primary)] focus:outline-none sm:text-xs"
                  />
                  {touched.email && fieldErrors.email && (
                    <p id="err-email" className="mt-1 text-[11px] text-[var(--danger)]">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-[11px] tracking-wider text-[var(--accent-primary)] uppercase"
                  >
                    &gt; PAYLOAD_MESSAGE ({values.message.trim().length}/2500)
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    value={values.message}
                    onChange={(e) => updateField('message', e.target.value)}
                    onBlur={() => handleBlur('message')}
                    aria-invalid={Boolean(touched.message && fieldErrors.message)}
                    aria-describedby={touched.message && fieldErrors.message ? 'err-message' : undefined}
                    placeholder="Role details, project inquiry, or interview invite..."
                    className="mt-1.5 w-full resize-y border border-[var(--border-subtle)] bg-[var(--bg-void)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/55 focus:border-[var(--accent-primary)] focus:outline-none sm:text-xs"
                  />
                  {touched.message && fieldErrors.message && (
                    <p id="err-message" className="mt-1 text-[11px] text-[var(--danger)]">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                {status.state === 'error' && (
                  <motion.div
                    role="alert"
                    initial={reducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-start gap-2 border border-[var(--danger)]/50 bg-[var(--danger)]/10 p-3 text-xs text-[var(--danger)]"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{status.detail}</span>
                  </motion.div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <NeonButton type="submit" disabled={status.state === 'sending'}>
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    {status.state === 'sending' ? 'Transmitting...' : 'Transmit Uplink'}
                  </NeonButton>
                  <span className="text-[10px] text-[var(--text-muted)] uppercase">
                    {provider.configured
                      ? `ENDPOINT: ${provider.kind.toUpperCase()}_ACTIVE`
                      : 'MODE: MAILTO_FALLBACK (SET ENV FOR API)'}
                  </span>
                </div>
              </form>
            )}
          </HudPanel>

          {/* Direct Channels & Status */}
          <HudPanel
            title="COMMS // CHANNELS"
            telemetry={profile.purpose.availabilityBadge}
            className="min-w-0"
          >
            <div className="space-y-4 font-mono">
              <div className="border border-[var(--border-subtle)] bg-[var(--bg-void)]/80 p-3.5">
                <p className="text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
                  DIRECT_EMAIL
                </p>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                  <a
                    href={`mailto:${profile.contact.email}`}
                    className="text-xs font-semibold break-all text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                  >
                    {profile.contact.email}
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopyEmail()}
                    className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-accent)] bg-[var(--bg-panel)] px-2.5 py-1 text-[10px] text-[var(--accent-primary)] uppercase hover:bg-[var(--accent-primary)]/15"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3 w-3" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        Copy Email
                      </>
                    )}
                  </button>
                </div>
              </div>

              <ul className="space-y-2">
                {profile.contact.links.map((ch) => (
                  <li key={ch.platform}>
                    <a
                      href={ch.url}
                      target={ch.platform === 'email' ? undefined : '_blank'}
                      rel={ch.platform === 'email' ? undefined : 'noreferrer'}
                      className="flex items-center justify-between gap-3 border border-[var(--border-subtle)] bg-[var(--bg-void)]/75 px-3.5 py-2.5 text-xs transition-colors hover:border-[var(--accent-primary)]"
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"
                        />
                        <span className="font-semibold text-[var(--text-primary)]">{ch.label}</span>
                        {ch.username && (
                          <span className="text-[11px] text-[var(--text-muted)]">
                            @{ch.username}
                          </span>
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] text-[var(--accent-primary)] uppercase">
                        ONLINE
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-[11px]">
                <span className="text-[var(--text-muted)]">{profile.purpose.workPreference}</span>
                {schedulingUrl ? (
                  <a
                    href={schedulingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 border border-[var(--border-accent)] px-2.5 py-1 text-[10px] text-[var(--accent-primary)] uppercase hover:bg-[var(--accent-primary)]/15"
                  >
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    Book Intro Slot
                  </a>
                ) : (
                  <Chip>SCHEDULING: OPTIONAL_ENV</Chip>
                )}
              </div>
            </div>
          </HudPanel>
        </div>
      </Reveal>
    </section>
  );
}
