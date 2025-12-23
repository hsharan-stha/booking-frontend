import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function SearchField({ field, config }: any) {
  const hasValue = !!field.value;

  return (
    <div className="relative w-full">
      <Input
        {...field}
        type="text"
        placeholder={config.placeholder ?? "Search"}
        disabled={config.disabled}
        className={cn(
          "pl-9 pr-7", 
          config.className
        )}
      />

      {/* Search icon */}
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

      {/* Clear button */}
      {hasValue && !config.disabled && (
        <Button
          type="button"
          variant={"ghost"}
          onClick={() => field.onChange("")}
          className="absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground hover:bg-transparent hover:text-foreground"
          tabIndex={-1}
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
