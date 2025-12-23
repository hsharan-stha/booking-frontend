import { useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

type FileFieldProps = {
  field: any; // RHF field
  config: {
    multiple?: boolean;
    disabled?: boolean;
    onChange?: (e: any, form?: any) => void;
  };
  form?: any;
};

export function FileField({ field, config, form }: FileFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleRemove = (index: number) => {
    const newFiles = Array.from(field.value).filter((_: any, i: number) => i !== index);
    field.onChange(newFiles.length > 0 ? newFiles : null);

    if (newFiles.length === 0 && inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const renderFile = (file: File, index: number) => (
    <div
      key={index}
      className="relative flex items-center justify-between gap-2 p-2 bg-gray-100 rounded-md"
    >
      <div>
        <span className="text-sm font-medium">{file.name}</span>
        <span className="text-xs text-muted-foreground"> ({file.type || "unknown type"})</span>
      </div>

      <Button
        size="sm"
        variant="ghost"
        className="p-1 no-hover"
        type="button"
        onClick={() => handleRemove(index)}
      >
        <X className="h-4 w-4 text-destructive" />
      </Button>
    </div>
  );

  return (
    <div className="flex flex-col gap-2">
      <Input
        ref={inputRef}
        type="file"
        disabled={config.disabled}
        multiple={config.multiple}
        onChange={(e) => {
          const files = e.target.files ? Array.from(e.target.files) : [];
          field.onChange(files.length > 0 ? files : null);
          config.onChange?.(e, form);
        }}
      />

      <div className="flex flex-col gap-2 max-h-40 overflow-y-auto overflow-x-hidden">
        {field.value && (Array.from(field.value) as File[]).map(renderFile)}
      </div>
    </div>
  );
}
