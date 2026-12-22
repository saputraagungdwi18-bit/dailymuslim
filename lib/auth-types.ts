export type FormState =
  | { error?: string; message?: string; fields?: Record<string, string> }
  | undefined;
