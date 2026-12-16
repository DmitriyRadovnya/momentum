import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { Search } from "lucide-react";

const inputBaseClass =
  "h-10 w-full rounded-btn border bg-surface px-3 text-sm outline-none transition-colors placeholder:text-muted";
const inputClass = `${inputBaseClass} border-line focus:border-primary`;
const labelClass = "mb-1.5 block text-[13px] text-muted";
const textareaClass =
  "min-h-24 w-full resize-y rounded-btn border border-line bg-surface px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted focus:border-primary";

type FieldLabelProps = {
  htmlFor?: string;
  children: ReactNode;
};

export function FieldLabel({ htmlFor, children }: FieldLabelProps) {
  return htmlFor ? (
    <label htmlFor={htmlFor} className={labelClass}>
      {children}
    </label>
  ) : (
    <span className={labelClass}>{children}</span>
  );
}

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  id: string;
  error?: string;
  hint?: string;
};

export function TextField({
  label,
  id,
  error,
  hint,
  className = "",
  ...rest
}: TextFieldProps) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <input
        id={id}
        {...rest}
        className={`${inputBaseClass} ${
          error ? "border-danger focus:border-danger" : "border-line focus:border-primary"
        } ${className}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy ?? rest["aria-describedby"]}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  id?: string;
  className?: string;
  children: ReactNode;
};

export function SelectField({
  label,
  id,
  className = "",
  children,
  ...rest
}: SelectFieldProps) {
  return (
    <div className={className}>
      {label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
      <select id={id} className={inputClass} {...rest}>
        {children}
      </select>
    </div>
  );
}

type TextareaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  id: string;
};

export function TextareaField({ label, id, ...rest }: TextareaFieldProps) {
  return (
    <div>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <textarea id={id} className={textareaClass} {...rest} />
    </div>
  );
}

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  "aria-label": string;
  className?: string;
};

export function SearchInput({
  value,
  onChange,
  placeholder,
  className = "",
  ...rest
}: SearchInputProps) {
  return (
    <div className={`relative ${className}`}>
      <Search
        size={16}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
      />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`${inputClass} pl-9`}
        {...rest}
      />
    </div>
  );
}
