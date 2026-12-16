import { type Control, Controller, type FieldValues, type Path } from 'react-hook-form';
import type { TextInputInstance } from 'react-native';

import { TextField, type TextFieldProps } from '@/components/ui/TextField';

export type FormTextFieldProps<T extends FieldValues> = Omit<TextFieldProps, 'value' | 'onChangeText' | 'error'> & {
  control: Control<T>;
  name: Path<T>;
};

/** TextField bound to React Hook Form; shows the field's validation message. */
export function FormTextField<T extends FieldValues>({ control, name, onBlur, ref, ...rest }: FormTextFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          {...rest}
          ref={(instance: TextInputInstance | null) => {
            // Keep both RHF (focus on error) and the caller's ref (next-field focus).
            field.ref(instance);
            if (typeof ref === 'function') ref(instance);
            else if (ref) ref.current = instance;
          }}
          value={(field.value as string | undefined) ?? ''}
          onChangeText={field.onChange}
          onBlur={(e) => {
            field.onBlur();
            onBlur?.(e);
          }}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}
