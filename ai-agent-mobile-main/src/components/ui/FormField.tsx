import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Input, type InputProps } from './Input';
import { Select, type SelectOption } from './Select';
import { useTheme } from '@/theme/ThemeProvider';

type Common<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  hint?: string;
};

type FormInputProps<T extends FieldValues> = Common<T> &
  Omit<InputProps, 'value' | 'onChangeText' | 'onSubmitEditing'> & {
    /** Called when the keyboard's "Go" key is pressed. */
    onSubmitEditing?: () => void;
  };

/**
 * A form input wired to react-hook-form.
 *
 * React Native has no uncontrolled inputs the way the DOM does, so every
 * field has to be controlled. `useController` is the supported way to do that.
 */
export function FormInput<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  onSubmitEditing,
  ...rest
}: FormInputProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Input
          {...rest}
          label={label}
          hint={hint}
          error={fieldState.error?.message}
          value={field.value === undefined || field.value === null ? '' : String(field.value)}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
          onSubmitEditing={onSubmitEditing ? () => onSubmitEditing() : undefined}
          ref={field.ref}
        />
      )}
    />
  );
}

type FormSelectProps<T extends FieldValues> = Common<T> & {
  options: SelectOption<string>[];
  placeholder?: string;
};

/** A dropdown wired to react-hook-form. */
export function FormSelect<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  options,
  placeholder,
}: FormSelectProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Select
          label={label}
          error={fieldState.error?.message}
          options={options}
          placeholder={placeholder}
          value={field.value ? String(field.value) : undefined}
          onChange={field.onChange}
        />
      )}
    />
  );
}

/**
 * A textarea. React Native's TextInput needs the height set explicitly,
 * because it grows with the content otherwise.
 */
export function FormTextarea<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  rows = 4,
  ...rest
}: Common<T> & { rows?: number; placeholder?: string }) {
  const { colors } = useTheme();

  return (
    <View style={styles.block}>
      {label ? <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text> : null}
      <Controller
        control={control}
        name={name}
        render={({ field, fieldState }) => (
          <>
            <TextInput
              {...rest}
              ref={field.ref}
              value={
                field.value === undefined || field.value === null ? '' : String(field.value)
              }
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              multiline
              numberOfLines={rows}
              textAlignVertical="top"
              placeholderTextColor={colors.mutedForeground}
              style={[
                styles.textarea,
                {
                  minHeight: rows * 22 + 20,
                  color: colors.foreground,
                  backgroundColor: colors.background,
                  borderColor: colors.input,
                },
              ]}
            />
            {fieldState.error?.message ? (
              <Text style={[styles.message, { color: colors.destructive }]}>
                {fieldState.error.message}
              </Text>
            ) : hint ? (
              <Text style={[styles.message, { color: colors.mutedForeground }]}>{hint}</Text>
            ) : null}
          </>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600' },
  textarea: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  message: { fontSize: 12 },
});
