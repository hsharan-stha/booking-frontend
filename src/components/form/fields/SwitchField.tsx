import { Switch } from "@/components/ui/switch";
import { FormFieldProps } from "../types";

export function SwitchField({ field, config }: FormFieldProps) {
  return (
    <div className="flex items-center justify-between mt-2">
      <span className="text-sm text-gray-700">
        {config.label}
      </span>

      <Switch
        checked={!!field.value}
        disabled={config.disabled}
        onCheckedChange={field.onChange}
      />
    </div>
  );
}
