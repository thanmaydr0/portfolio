import type { ContactFormValues } from './contactSchema';

export type ContactProviderKind = 'formspree' | 'web3forms' | 'emailjs' | 'mailto';

export interface ContactSendResult {
  ok: boolean;
  provider: ContactProviderKind;
  mode: 'api' | 'mailto';
  detail: string;
  mailtoUrl?: string;
}

export interface ContactProvider {
  readonly kind: ContactProviderKind;
  readonly configured: boolean;
  send: (values: ContactFormValues) => Promise<ContactSendResult>;
}

export function buildMailtoUrl(recipientEmail: string, values: ContactFormValues): string {
  const subject = encodeURIComponent(`[Portfolio Uplink] Message from ${values.name}`);
  const body = encodeURIComponent(
    `From: ${values.name} <${values.email}>\n\n${values.message}`,
  );
  return `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
}

export function createContactProvider(options: {
  preferredProvider: ContactProviderKind;
  recipientEmail: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}): ContactProvider {
  const env = options.env ?? process.env;
  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  const selected = (
    (env.NEXT_PUBLIC_CONTACT_PROVIDER?.trim().toLowerCase() as ContactProviderKind | undefined) ||
    options.preferredProvider
  );

  const formspreeEndpoint = env.NEXT_PUBLIC_FORMSPREE_ENDPOINT?.trim() ?? '';
  const web3formsKey = env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim() ?? '';
  const emailjsService = env.NEXT_PUBLIC_EMAILJS_SERVICE_ID?.trim() ?? '';
  const emailjsTemplate = env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID?.trim() ?? '';
  const emailjsKey = env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY?.trim() ?? '';

  if (selected === 'formspree' && formspreeEndpoint) {
    return {
      kind: 'formspree',
      configured: true,
      async send(values) {
        const res = await fetchFn(formspreeEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: values.name,
            email: values.email,
            message: values.message,
            _subject: `[Portfolio Uplink] ${values.name}`,
          }),
        });
        if (!res.ok) {
          return {
            ok: false,
            provider: 'formspree',
            mode: 'api',
            detail: `Formspree rejected transmission (HTTP ${res.status}). Use Copy Email or retry.`,
          };
        }
        return {
          ok: true,
          provider: 'formspree',
          mode: 'api',
          detail: 'Message routed cleanly through Formspree uplink.',
        };
      },
    };
  }

  if (selected === 'web3forms' && web3formsKey) {
    return {
      kind: 'web3forms',
      configured: true,
      async send(values) {
        const res = await fetchFn('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: web3formsKey,
            name: values.name,
            email: values.email,
            message: values.message,
            from_name: 'Portfolio Uplink',
          }),
        });
        if (!res.ok) {
          return {
            ok: false,
            provider: 'web3forms',
            mode: 'api',
            detail: `Web3Forms rejected transmission (HTTP ${res.status}).`,
          };
        }
        return {
          ok: true,
          provider: 'web3forms',
          mode: 'api',
          detail: 'Message transmitted cleanly via Web3Forms.',
        };
      },
    };
  }

  if (selected === 'emailjs' && emailjsService && emailjsTemplate && emailjsKey) {
    return {
      kind: 'emailjs',
      configured: true,
      async send(values) {
        const res = await fetchFn('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: emailjsService,
            template_id: emailjsTemplate,
            user_id: emailjsKey,
            template_params: {
              from_name: values.name,
              reply_to: values.email,
              message: values.message,
            },
          }),
        });
        if (!res.ok) {
          return {
            ok: false,
            provider: 'emailjs',
            mode: 'api',
            detail: `EmailJS rejected transmission (HTTP ${res.status}).`,
          };
        }
        return {
          ok: true,
          provider: 'emailjs',
          mode: 'api',
          detail: 'Message transmitted cleanly via EmailJS.',
        };
      },
    };
  }

  // Fallback when provider env vars are unset (static export friendly).
  return {
    kind: 'mailto',
    configured: selected === 'mailto',
    async send(values) {
      const mailtoUrl = buildMailtoUrl(options.recipientEmail, values);
      return {
        ok: true,
        provider: 'mailto',
        mode: 'mailto',
        mailtoUrl,
        detail: `No remote endpoint set (${selected}); generated signed mailto payload for ${options.recipientEmail}.`,
      };
    },
  };
}
