type Props = {
  label: string;
  name: string;
  defaultValue?: string | number;
  type?: string;
  textarea?: boolean;
  required?: boolean;
  help?: string;
  rows?: number;
};

const inputClass =
  "w-full rounded-sm border border-rule bg-paper px-3 py-2 text-ink";

export function Field({
  label,
  name,
  defaultValue,
  type = "text",
  textarea = false,
  required = false,
  help,
  rows = 3,
}: Props) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium">{label}</span>
      {textarea ? (
        <textarea
          name={name}
          defaultValue={defaultValue}
          required={required}
          rows={rows}
          className={inputClass}
        />
      ) : (
        <input
          name={name}
          type={type}
          defaultValue={defaultValue}
          required={required}
          className={inputClass}
        />
      )}
      {help && <span className="text-sm text-muted">{help}</span>}
    </label>
  );
}
