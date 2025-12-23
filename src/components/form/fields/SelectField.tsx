import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { FormFieldProps } from "../types";

export function SelectField({ field, config, form }: FormFieldProps) {
  return (
    <Select
      value={field.value ? String(field.value) : ""}
      onValueChange={(v) => {
        field.onChange(v);
        config.onChange?.(v, form);
      }}
      disabled={config.disabled}
    >
      <SelectTrigger className="text-[100px]">
        <SelectValue
          placeholder={`${
            config.placeholder
              ? config.placeholder
              : "Select" + " " + config.label
          }`}
        />
      </SelectTrigger>
      <SelectContent>
        {config.options?.map((opt) => (
          <SelectItem key={opt.value} value={String(opt.value)}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
