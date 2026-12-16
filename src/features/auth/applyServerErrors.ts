import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

import { getErrorMessage, isAppError } from '@/core/errors';

/**
 * Maps ASP.NET validation errors onto form fields. Returns a form-level
 * message for anything that could not be attached to a field.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
): string | null {
  if (isAppError(error) && error.fieldErrors) {
    let attached = false;
    for (const [key, messages] of Object.entries(error.fieldErrors)) {
      if ((fields as readonly string[]).includes(key) && messages[0]) {
        setError(key as Path<T>, { type: 'server', message: messages[0] });
        attached = true;
      }
    }
    if (attached) return null;
  }
  return getErrorMessage(error);
}
