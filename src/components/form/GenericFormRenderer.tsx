import { cn } from "@/lib/utils";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "../ui/form";
import { FieldConfig } from "./types";

import { renderField } from "./utils/renderField";

export function GenericFormRenderer({
  form,
  fields,
}: {
  form: any;
  fields: FieldConfig[];
}) {
  const labelClass = "text-base text-gray-600";

  return (
    <>
      {fields.map((fieldConfig) => {
        if (fieldConfig.hide?.(form)) return null;

        return (
          <FormField
            key={fieldConfig.name}
            name={fieldConfig.name}
            control={form.control}
            render={({ field }) => (
              <FormItem className={cn(fieldConfig.className)}>
                <FormLabel className={labelClass}>
                  {fieldConfig.label}
                </FormLabel>

                <FormControl>
                  {renderField(fieldConfig, field, form)}
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
        );
      })}
    </>
  );
}
