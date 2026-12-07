import { useState } from 'react';
import emailjs from '@emailjs/browser';
import {
  Mail,
  MapPin,
  Phone,
  Send,
  Github,
  Linkedin,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Download,
} from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { PERSONAL, SOCIAL_LINKS, isConfiguredEmail, isConfiguredUrl } from '@/data/portfolio';

const ICONS: Record<string, typeof Github> = {
  GitHub: Github,
  LinkedIn: Linkedin,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type FormState = {
  name: string;
  email: string;
  message: string;
  website: string; // Honeypot field for spam bots
};

type FieldErrors = Partial<Record<'name' | 'email' | 'message', string>>;

type SubmitStatus = 'idle' | 'sending' | 'success' | 'error';

export function Contact() {
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [feedback, setFeedback] = useState<string>('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    message: '',
    website: '',
  });

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedMessage = form.message.trim();

    if (!trimmedName) {
      next.name = 'Please enter your name.';
    } else if (trimmedName.length < 2) {
      next.name = 'Name must be at least 2 characters.';
    }

    if (!trimmedEmail) {
      next.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      next.email = 'Please enter a valid email address.';
    }

    if (!trimmedMessage) {
      next.message = 'Please enter a message.';
    } else if (trimmedMessage.length < 10) {
      next.message = 'Message must be at least 10 characters.';
    }

    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;

    // Honeypot check: silently ignore automated bot submissions
    if (form.website.trim() !== '') {
      setStatus('success');
      setFeedback('Thank you! Your message has been received.');
      setForm({ name: '', email: '', message: '', website: '' });
      return;
    }

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus('idle');
      setFeedback('');
      return;
    }

    setErrors({});

    const isConfiguredEnv = (val?: string): val is string =>
      Boolean(val && !val.startsWith('your_') && !val.endsWith('_here'));

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim();
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim();
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim();

    if (!isConfiguredEnv(serviceId) || !isConfiguredEnv(templateId) || !isConfiguredEnv(publicKey)) {
      setStatus('error');
      setFeedback(
        `Email delivery is not configured yet (missing EmailJS environment variables). Please email ${PERSONAL.email} directly.`
      );
      return;
    }

    setStatus('sending');
    setFeedback('');

    try {
      const response = await emailjs.send(
        serviceId,
        templateId,
        {
          name: form.name.trim(),
          email: form.email.trim(),
          from_name: form.name.trim(),
          from_email: form.email.trim(),
          reply_to: form.email.trim(),
          to_name: PERSONAL.name,
          to_email: PERSONAL.email,
          message: form.message.trim(),
        },
        { publicKey }
      );

      if (response.status !== 200) {
        throw new Error(`EmailJS returned unexpected status ${response.status}`);
      }

      setStatus('success');
      setFeedback('Message sent successfully! Thank you for reaching out — I will reply soon.');
      setForm({ name: '', email: '', message: '', website: '' });
    } catch (err) {
      console.error('[EmailJS Send Error]', err);
      setStatus('error');
      setFeedback(
        `Unable to send message right now. Please try again or email ${PERSONAL.email} directly.`
      );
    }
  };

  return (
    <section id="contact" className="section-pad relative">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="06 — Contact"
          title="Let's build the"
          highlight="future together"
          description="Have an idea, opportunity, or just want to connect? I'd love to hear from you."
        />

        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          {/* Left: info */}
          <Reveal>
            <div className="glass rounded-3xl p-8 h-full flex flex-col">
              <h3 className="font-display text-2xl font-semibold text-white">
                Get in touch
              </h3>
              <p className="mt-3 text-slate-400 leading-relaxed">
                Whether it&apos;s a collaboration, a question, or a conversation about AI —
                my inbox is always open.
              </p>

              <div className="mt-8 space-y-4">
                {isConfiguredEmail(PERSONAL.email) ? (
                  <a
                    href={`mailto:${PERSONAL.email}`}
                    className="flex items-center gap-3 group"
                  >
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-glow/15 border border-white/10 group-hover:bg-violet-glow/25 transition-colors">
                      <Mail size={18} className="text-violet-glow" />
                    </span>
                    <span className="text-slate-300 group-hover:text-white transition-colors">
                      {PERSONAL.email}
                    </span>
                  </a>
                ) : (
                  <div className="flex items-center gap-3 text-slate-400">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-glow/15 border border-white/10">
                      <Mail size={18} className="text-violet-glow" />
                    </span>
                    <span className="text-sm text-slate-400">
                      Email not yet published
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-glow/15 border border-white/10">
                    <MapPin size={18} className="text-cyan-glow" />
                  </span>
                  <span className="text-slate-300">{PERSONAL.location}</span>
                </div>
                <a
                  href={`tel:${PERSONAL.phone}`}
                  className="flex items-center gap-3 group"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-glow/15 border border-white/10 group-hover:bg-violet-glow/25 transition-colors">
                    <Phone size={18} className="text-violet-glow" />
                  </span>
                  <span className="text-slate-300 group-hover:text-white transition-colors">
                    {PERSONAL.phone}
                  </span>
                </a>
                <a
                  href={PERSONAL.resumeUrl}
                  download={PERSONAL.resumeFileName}
                  className="inline-flex items-center gap-2 rounded-full border border-cyan-glow/40 bg-cyan-glow/10 px-4 py-2 text-xs font-medium text-white transition-all hover:bg-cyan-glow/20 hover:border-cyan-glow/70 mt-2"
                >
                  <Download size={14} className="text-cyan-glow" />
                  Download Resume (PDF)
                </a>
              </div>

              <div className="mt-auto pt-8">
                <div className="font-mono text-xs uppercase tracking-[0.25em] text-slate-500 mb-4">
                  Find me online
                </div>
                <div className="flex flex-wrap gap-3">
                  {SOCIAL_LINKS.map((link) => {
                    const Icon = ICONS[link.label] ?? Github;
                    const active = isConfiguredUrl(link.href);
                    return active ? (
                      <a
                        key={link.label}
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={link.label}
                        className="grid h-11 w-11 place-items-center rounded-xl glass glass-hover text-slate-300 hover:text-white"
                      >
                        <Icon size={18} />
                      </a>
                    ) : (
                      <span
                        key={link.label}
                        aria-disabled="true"
                        title={`${link.label} link not added yet`}
                        className="inline-flex h-11 items-center gap-2 rounded-xl glass px-3.5 text-xs text-slate-500 cursor-not-allowed opacity-70"
                      >
                        <Icon size={16} />
                        <span>{link.label} (Soon)</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right: form */}
          <Reveal delay={150}>
            <form
              onSubmit={handleSubmit}
              noValidate
              className="glass rounded-3xl p-8 space-y-5"
            >
              {/* Honeypot field — hidden from human users */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  id="contact-name"
                  label="Name"
                  value={form.name}
                  onChange={(v) => {
                    setForm((f) => ({ ...f, name: v }));
                    if (errors.name) setErrors((er) => ({ ...er, name: undefined }));
                  }}
                  placeholder="Your name"
                  error={errors.name}
                  required
                />
                <Field
                  id="contact-email"
                  label="Email"
                  type="email"
                  value={form.email}
                  onChange={(v) => {
                    setForm((f) => ({ ...f, email: v }));
                    if (errors.email) setErrors((er) => ({ ...er, email: undefined }));
                  }}
                  placeholder="you@email.com"
                  error={errors.email}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-medium text-slate-300 mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, message: e.target.value }));
                    if (errors.message) setErrors((er) => ({ ...er, message: undefined }));
                  }}
                  placeholder="Tell me about your idea..."
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className={`w-full rounded-xl border bg-white/[0.03] px-4 py-3 text-white placeholder:text-slate-600 outline-none transition-colors focus:bg-white/[0.05] ${
                    errors.message
                      ? 'border-rose-400/70 focus:border-rose-400'
                      : 'border-white/10 focus:border-violet-glow/50'
                  }`}
                />
                {errors.message && (
                  <p id="contact-message-error" role="alert" className="mt-1.5 text-xs text-rose-400">
                    {errors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={status === 'sending'}
                className="group relative inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-glow to-cyan-glow px-7 py-3.5 font-medium text-ink-950 transition-transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {status === 'sending' ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Sending message…
                  </>
                ) : (
                  <>
                    <Send size={17} />
                    Send message
                  </>
                )}
                {status !== 'sending' && (
                  <span className="absolute inset-0 rounded-full bg-gradient-to-r from-violet-glow to-cyan-glow blur-lg opacity-40 group-hover:opacity-70 transition-opacity" />
                )}
              </button>

              {feedback && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs leading-relaxed ${
                    status === 'success'
                      ? 'border-cyan-glow/35 bg-cyan-glow/10 text-cyan-200'
                      : 'border-rose-400/35 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  {status === 'success' ? (
                    <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-cyan-glow" />
                  ) : (
                    <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-400" />
                  )}
                  <span>{feedback}</span>
                </div>
              )}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  error?: string;
}) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-300 mb-2">
        {label}
      </label>
      <input
        id={id}
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`w-full rounded-xl border bg-white/[0.03] px-4 py-3 text-white placeholder:text-slate-600 outline-none transition-colors focus:bg-white/[0.05] ${
          error
            ? 'border-rose-400/70 focus:border-rose-400'
            : 'border-white/10 focus:border-violet-glow/50'
        }`}
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
