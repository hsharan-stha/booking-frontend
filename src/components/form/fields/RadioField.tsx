import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { FormFieldProps } from "../types";

export function RadioField({ field, config }: FormFieldProps) {
  return (
    <RadioGroup
      value={field.value}
      onValueChange={field.onChange}
      className="flex gap-6"
    >
      {config.options?.map((opt) => (
        <div key={opt.value} className="flex items-center gap-2">
          <RadioGroupItem
            value={String(opt.value)}
            id={`${config.name}-${opt.value}`}
            disabled={config.disabled}
          />
          <label htmlFor={`${config.name}-${opt.value}`}>
            {opt.label}
          </label>
        </div>
      ))}
    </RadioGroup>
  );
}
