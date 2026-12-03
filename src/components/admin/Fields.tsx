"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Markdown } from "@/lib/markdown";
import { useEntityForm } from "./EntityForm";

const controlClass =
  "w-full rounded-control border border-line bg-surface px-4 py-3 text-base text-ink placeholder:text-muted read-only:bg-paper read-only:text-muted aria-[invalid=true]:border-danger";

function useField(name: string) {
  const { entity, initial, state } = useEntityForm();
  const t = useTranslations(`admin.${entity}`);
  const e = useTranslations("admin.errors");
  const value = state.values?.[name] ?? initial[name] ?? "";
  const key = name.replace(/(Tr|En)$/, "");
  const errorCode = state.errors[name];
  return {
    label: t(`fields.${key}`),
    hint: t.has(`hints.${key}`) ? t(`hints.${key}`) : undefined,
    value,
    error: errorCode ? e(errorCode) : undefined,
    id: `${entity}-${name}`,
  };
}

type Meta = { id: string; label: string; hint?: string; error?: string; optional?: boolean; badge?: string };

function FieldFrame({ meta, children }: { meta: Meta; children: ReactNode }) {
  const t = useTranslations("admin.common");
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={meta.id} className="flex flex-wrap items-center gap-x-2 font-medium">
        {meta.label}
        {meta.badge && (
          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent-strong">
            {meta.badge}
          </span>
        )}
        {meta.optional && <span className="text-sm font-normal text-muted">{t("optional")}</span>}
      </label>
      {children}
      {meta.hint && (
        <p id={`${meta.id}-hint`} className="text-sm text-muted">
          {meta.hint}
        </p>
      )}
      {meta.error && (
        <p id={`${meta.id}-error`} className="text-sm font-medium text-danger">
          {meta.error}
        </p>
      )}
    </div>
  );
}

function describedBy(meta: Meta) {
  const ids = [meta.hint && `${meta.id}-hint`, meta.error && `${meta.id}-error`].filter(Boolean);
  return ids.length > 0 ? ids.join(" ") : undefined;
}

type InputProps = {
  name: string;
  optional?: boolean;
  type?: "text" | "email" | "number" | "date" | "url";
  readOnly?: boolean;
  placeholder?: string;
  badge?: string;
};

export function TextField({ name, optional, type = "text", readOnly, placeholder, badge }: InputProps) {
  const f = useField(name);
  const meta = { ...f, optional, badge };
  return (
    <FieldFrame meta={meta}>
      <input
        id={f.id}
        name={name}
        type={type}
        defaultValue={f.value}
        key={f.value}
        readOnly={readOnly}
        placeholder={placeholder}
        aria-invalid={f.error ? true : undefined}
        aria-describedby={describedBy(meta)}
        className={controlClass}
      />
    </FieldFrame>
  );
}

type AreaProps = { name: string; rows?: number; optional?: boolean; badge?: string; mono?: boolean };

export function TextArea({ name, rows = 4, optional, badge, mono }: AreaProps) {
  const f = useField(name);
  const meta = { ...f, optional, badge };
  return (
    <FieldFrame meta={meta}>
      <textarea
        id={f.id}
        name={name}
        rows={rows}
        defaultValue={f.value}
        key={f.value}
        aria-invalid={f.error ? true : undefined}
        aria-describedby={describedBy(meta)}
        className={`${controlClass} ${mono ? "font-mono text-sm" : ""}`}
      />
    </FieldFrame>
  );
}

// Aynı alanın Türkçe ve İngilizce hali yan yana (<name>Tr, <name>En).
export function PairField({
  name,
  multiline,
  rows,
  optional,
  mono,
}: {
  name: string;
  multiline?: boolean;
  rows?: number;
  optional?: boolean;
  mono?: boolean;
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {multiline ? (
        <>
          <TextArea name={`${name}Tr`} badge="TR" rows={rows} optional={optional} mono={mono} />
          <TextArea name={`${name}En`} badge="EN" rows={rows} optional={optional} mono={mono} />
        </>
      ) : (
        <>
          <TextField name={`${name}Tr`} badge="TR" optional={optional} />
          <TextField name={`${name}En`} badge="EN" optional={optional} />
        </>
      )}
    </div>
  );
}

export function CheckField({ name }: { name: string }) {
  const f = useField(name);
  const { state, initial } = useEntityForm();
  const checked = state.values ? state.values[name] === "on" : initial[name] === "on";
  const meta = { ...f };
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={f.id} className="flex items-center gap-3 font-medium">
        <input
          id={f.id}
          name={name}
          type="checkbox"
          defaultChecked={checked}
          key={String(checked)}
          aria-describedby={describedBy(meta)}
          className="size-5 accent-accent"
        />
        {f.label}
      </label>
      {f.hint && (
        <p id={`${f.id}-hint`} className="pl-8 text-sm text-muted">
          {f.hint}
        </p>
      )}
    </div>
  );
}

// Markdown metin alanı: yazarken altında canlı önizleme açılabilir.
export function MarkdownField({ name, badge }: { name: string; badge: string }) {
  const f = useField(name);
  const t = useTranslations("admin.common");
  const [draft, setDraft] = useState<string | null>(null);
  const current = draft ?? f.value;
  const meta = { ...f, badge };

  return (
    <FieldFrame meta={meta}>
      <textarea
        id={f.id}
        name={name}
        rows={16}
        defaultValue={f.value}
        key={f.value}
        onChange={(event) => setDraft(event.target.value)}
        aria-invalid={f.error ? true : undefined}
        aria-describedby={describedBy(meta)}
        className={`${controlClass} font-mono text-sm leading-relaxed`}
      />
      <details className="rounded-control border border-line bg-surface">
        <summary className="cursor-pointer px-4 py-3 font-medium">{t("preview")}</summary>
        <div className="border-t border-line p-4">
          {current.trim() ? <Markdown source={current} /> : <p className="text-muted">{t("previewEmpty")}</p>}
        </div>
      </details>
    </FieldFrame>
  );
}

export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-5 rounded-card border border-line bg-surface p-5 sm:p-7">
      <legend className="-ml-1 px-1 font-display text-xl font-semibold tracking-tight">{title}</legend>
      {description && <p className="-mt-2 text-muted">{description}</p>}
      {children}
    </fieldset>
  );
}
