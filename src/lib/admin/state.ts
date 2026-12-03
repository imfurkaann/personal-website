// Form durumu: sunucu eylemleri bunu döner, form bileşenleri gösterir.
// `errors` değerleri ve `message` çeviri anahtarlarıdır (admin.errors.*).
export type FormState = {
  status: "idle" | "error" | "saved";
  message?: string;
  errors: Record<string, string>;
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle", errors: {} };
