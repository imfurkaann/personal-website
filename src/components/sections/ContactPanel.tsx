"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Check, Copy } from "@/components/ui/Icons";

const field =
  "min-h-12 w-full rounded-control border border-line bg-paper px-4 py-3 text-base text-ink placeholder:text-muted/70 hover:border-accent";

// E-posta kartı (kopyala düğmesiyle) ve mesaj formu. Form sunucuya göndermez:
// bilgileri hazır bir e-posta taslağına çevirip kişinin e-posta uygulamasında açar.
export function ContactPanel({ email }: { email: string }) {
  const t = useTranslations("contact");
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Pano kullanılamıyorsa adres zaten metin olarak görünür ve seçilebilir.
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const subject = t("form.subject", { name: name.trim() });
    const body = `${message.trim()}\n\n${name.trim()}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <section
        aria-labelledby="email-title"
        className="flex flex-col justify-between gap-8 rounded-card border border-line bg-paper/80 p-6 sm:p-8 lg:col-span-2"
      >
        <div className="flex flex-col gap-3">
          <h2 id="email-title" className="text-2xl tracking-tight">
            {t("emailTitle")}
          </h2>
          <p className="text-muted">{t("emailText")}</p>
        </div>
        <div className="flex flex-col gap-3">
          <a
            href={`mailto:${email}`}
            className="break-all text-lg font-medium text-accent-strong underline decoration-line underline-offset-4 hover:decoration-accent"
          >
            {email}
          </a>
          <button
            type="button"
            onClick={copy}
            className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-full border border-line bg-paper px-5 font-medium hover:border-accent hover:text-accent-strong"
          >
            {copied ? <Check className="size-5" /> : <Copy className="size-5" />}
            {copied ? t("copied") : t("copy")}
          </button>
          <p role="status" className="sr-only">
            {copied ? t("copied") : ""}
          </p>
        </div>
      </section>

      <form
        onSubmit={submit}
        aria-labelledby="form-title"
        className="flex flex-col gap-5 rounded-card border border-line bg-paper/80 p-6 sm:p-8 lg:col-span-3"
      >
        <h2 id="form-title" className="text-2xl tracking-tight">
          {t("form.title")}
        </h2>
        <label className="flex flex-col gap-2 font-medium">
          {t("form.name")}
          <input
            name="name"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={field}
          />
        </label>
        <label className="flex flex-col gap-2 font-medium">
          {t("form.message")}
          <textarea
            name="message"
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t("form.placeholder")}
            className={field}
          />
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          <button
            type="submit"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 text-base font-medium text-accent-ink hover:bg-accent-strong"
          >
            {t("form.send")}
          </button>
          <p className="text-sm text-muted">{t("form.hint")}</p>
        </div>
      </form>
    </div>
  );
}
