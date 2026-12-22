import { cn } from "@/lib/utils";

export function Field({
  id,
  label,
  type = "text",
  defaultValue,
  autoComplete,
  required = true,
  hint,
}: {
  id: string;
  label: string;
  type?: string;
  defaultValue?: string;
  autoComplete?: string;
  required?: boolean;
  hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        required={required}
        className={cn(
          "h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none transition-colors",
          "focus-visible:ring-2 focus-visible:ring-ring"
        )}
      />
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
