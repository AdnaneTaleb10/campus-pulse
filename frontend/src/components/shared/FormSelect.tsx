import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type SelectOption = {
  label: string;
  /** Must not be empty: an empty value means nothing is selected. */
  value: string;
};

type Props = {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  /** Submits the value with the form under this name. */
  name?: string;
  className?: string;
};

/** A single-choice form field. */
export default function FormSelect({
  value,
  options,
  onChange,
  label,
  placeholder,
  required,
  disabled,
  id,
  name,
  className,
}: Props) {
  return (
    <Select
      value={value}
      // The hidden native field can report an empty value while options load.
      onValueChange={(next) => next && onChange(next)}
      required={required}
      disabled={disabled}
      name={name}
    >
      <SelectTrigger
        id={id}
        aria-label={label}
        className={cn(
          "mt-2 rounded-lg border-slate-300 focus-visible:border-primary",
          className,
        )}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
