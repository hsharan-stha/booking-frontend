import { useRef, useEffect } from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { FieldConfig } from "../types";

type MultiSelectFieldProps = {
  field: any; // react-hook-form controller props
  config: FieldConfig;
  form?: any;
};

export function MultiSelectField({
  field,
  config,
  form,
}: MultiSelectFieldProps) {
  const selectedValues: string[] = Array.isArray(field.value)
    ? field.value.map(String)
    : [];

  const containerRef = useRef<HTMLButtonElement>(null);

  const toggleValue = (value: string) => {
    const newValues = selectedValues.includes(value)
      ? selectedValues.filter((v) => v !== value)
      : [...selectedValues, value];

    field.onChange(newValues);
    config.onChange?.(newValues, form);
  };

  // Scroll to the end whenever selectedValues changes
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollLeft = containerRef.current.scrollWidth;
    }
  }, [selectedValues]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          ref={containerRef}
          variant="outline"
          className="
              w-full 
              text-left 
              flex 
              gap-2 
              overflow-x-auto 
              scrollbar-hide 
              whitespace-nowrap 
              px-2
              scroll-pl-2
            "
          style={{
            scrollPaddingLeft: 8, // ensures first item never hides
            scrollPaddingRight: 8, // ensures last item never hides
          }}
        >
          {selectedValues.length > 0
            ? selectedValues
                .map(
                  (id) =>
                    config.options?.find(
                      (opt) => String(opt.value) === String(id)
                    )?.label
                )
                .filter(Boolean)
                .map((label, idx) => (
                  <span
                    key={idx}
                    className="shrink-0 px-2 py-0.5 bg-gray-200 rounded-full text-sm"
                  >
                    {label}
                  </span>
                ))
            : `Select ${config.label}`}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-60">
        <div className="flex flex-col space-y-1">
          {config.options?.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <Checkbox
                checked={selectedValues.includes(String(opt.value))}
                onCheckedChange={() => toggleValue(String(opt.value))}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
