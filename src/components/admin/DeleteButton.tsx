"use client";

import { useTranslations } from "next-intl";
import { HiddenLocale } from "./HiddenLocale";

type Props = {
  action: (formData: FormData) => Promise<void>;
  field: string;
  value: string;
  confirm: string;
};

// Silmeden önce onay ister; geri alınamaz.
export function DeleteButton({ action, field, value, confirm }: Props) {
  const t = useTranslations("admin.common");

  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirm)) event.preventDefault();
      }}
    >
      <HiddenLocale />
      <input type="hidden" name={field} value={value} />
      <button
        type="submit"
        className="inline-flex min-h-11 items-center rounded-full border border-danger px-5 font-medium text-danger hover:bg-danger hover:text-paper"
      >
        {t("delete")}
      </button>
    </form>
  );
}
