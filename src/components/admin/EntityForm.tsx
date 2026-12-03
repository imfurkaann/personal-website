"use client";

import { createContext, useActionState, useContext, useEffect, useRef, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { initialFormState, type FormState } from "@/lib/admin/state";
import { Check } from "@/components/ui/Icons";

type FormContextValue = {
  entity: string;
  initial: Record<string, string>;
  state: FormState;
};

const FormContext = createContext<FormContextValue | null>(null);

export function useEntityForm() {
  const ctx = useContext(FormContext);
  if (!ctx) throw new Error("Alan bileşenleri EntityForm içinde kullanılmalı.");
  return ctx;
}

type Props = {
  entity: string;
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  initial: Record<string, string>;
  hidden?: Record<string, string>;
  backHref: string;
  children: ReactNode;
};

export function EntityForm({ entity, action, initial, hidden, backHref, children }: Props) {
  const t = useTranslations("admin");
  const locale = useLocale();
  const [state, formAction, pending] = useActionState(action, initialFormState);
  const formRef = useRef<HTMLFormElement>(null);

  // Hatalı gönderimden sonra imleç ilk hatalı alana gider.
  useEffect(() => {
    if (state.status !== "error") return;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  return (
    <FormContext.Provider value={{ entity, initial, state }}>
      <form ref={formRef} action={formAction} noValidate className="flex flex-col gap-8">
        <input type="hidden" name="locale" value={locale} />
        {Object.entries(hidden ?? {}).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}

        {state.status === "error" && state.message && (
          <p
            role="alert"
            className="rounded-control border border-danger px-4 py-3 text-danger"
          >
            {t(`errors.${state.message}`)}
          </p>
        )}

        {children}

        <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-4 border-t border-line bg-paper/90 px-4 py-4 backdrop-blur sm:-mx-8 sm:px-8">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-12 items-center rounded-full bg-accent px-7 text-base font-medium text-accent-ink hover:bg-accent-strong disabled:opacity-60"
          >
            {pending ? t("common.saving") : t("common.save")}
          </button>
          <Link href={backHref} className="inline-flex min-h-12 items-center px-2 text-muted hover:text-accent-strong">
            {t("common.back")}
          </Link>
          <p role="status" className="inline-flex items-center gap-2 text-success">
            {state.status === "saved" && !pending && (
              <>
                <Check className="size-5" />
                {t("common.saved")}
              </>
            )}
          </p>
        </div>
      </form>
    </FormContext.Provider>
  );
}
