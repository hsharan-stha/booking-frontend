import { Input } from "@/components/ui/input";

export function TextInputField({ field, config }: any) {
  return (
    <Input
      {...field}
      type={config.type}
      placeholder={config.placeholder}
      disabled={config.disabled}
    />
  );
}
