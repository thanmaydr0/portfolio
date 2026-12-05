import { z } from 'zod';

export const MIN_CONTACT_FILL_MS = 1500;

export const ContactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Identifier must be at least 2 characters.')
    .max(100, 'Identifier cannot exceed 100 characters.'),
  email: z
    .string()
    .trim()
    .email('Enter a valid return email address.')
    .max(160, 'Email cannot exceed 160 characters.'),
  message: z
    .string()
    .trim()
    .min(10, 'Transmission payload must be at least 10 characters.')
    .max(2500, 'Transmission payload cannot exceed 2500 characters.'),
});

export type ContactFormValues = z.infer<typeof ContactFormSchema>;

export interface ContactFieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function validateContactFields(values: ContactFormValues): ContactFieldErrors {
  const parsed = ContactFormSchema.safeParse(values);
  if (parsed.success) return {};
  const errs: ContactFieldErrors = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0];
    if (key === 'name' || key === 'email' || key === 'message') {
      errs[key] ??= issue.message;
    }
  }
  return errs;
}

export function checkSpamTraps(input: {
  honeypot: string;
  elapsedMs: number;
  minElapsedMs?: number;
}): { ok: true } | { ok: false; reason: 'honeypot' | 'timetrap'; message: string } {
  if (input.honeypot.trim().length > 0) {
    return {
      ok: false,
      reason: 'honeypot',
      message: 'SPAM_FILTER // Request rejected by automated honeypot verification.',
    };
  }
  const threshold = input.minElapsedMs ?? MIN_CONTACT_FILL_MS;
  if (input.elapsedMs < threshold) {
    return {
      ok: false,
      reason: 'timetrap',
      message: 'ANTI_BOT_DELAY // Submitted too quickly. Please review your message and resend.',
    };
  }
  return { ok: true };
}
