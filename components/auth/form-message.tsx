export function FormMessage({ error, message }: { error?: string; message?: string }) {
  if (error)
    return (
      <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
        {error}
      </p>
    );
  if (message)
    return (
      <p role="status" className="rounded-xl border border-primary/40 bg-primary/5 px-3 py-2 text-sm text-primary">
        {message}
      </p>
    );
  return null;
}
