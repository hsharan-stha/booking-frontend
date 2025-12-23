import { Textarea } from "@/components/ui/textarea";

export function TextareaField({ field, config }: any) {
  return (
    <Textarea
      {...field}
      type={config.type}
      placeholder={config.placeholder}
      disabled={config.disabled}
    />
  );
}
