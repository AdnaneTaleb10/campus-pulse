import { ListFilter } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { SelectOption } from "./FormSelect";

type FilterDropdownProps = {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  label: string;
  className?: string;
};

/** Narrows a list to one option. */
export default function FilterDropdown({
  value,
  options,
  onChange,
  label,
  className = "",
}: FilterDropdownProps) {
  return (
    <div className={className}>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label} className="shadow-sm">
          <ListFilter size={16} className="text-indigo-500" />
          <span className="flex-1 font-medium">
            <SelectValue />
          </span>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
