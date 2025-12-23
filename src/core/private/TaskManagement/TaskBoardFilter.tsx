import { useForm } from "react-hook-form";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { GenericFormRenderer } from "@/components/form/GenericFormRenderer";
import { useTaskBoardContext } from "@/components/ContextApi/TaskBoardContext";
import { TaskFilterForm } from "./types";
import { TaskBoardFilterFields } from "./fields";
import { useEmployeeList } from "@/hooks/useEmployeeList";
import { useBuildingsByUser } from "@/hooks/useBuildingByUser";
import { Search, X } from "lucide-react";
import { useEffect } from "react";

interface TaskBoardFilterProps {
  onClose?: () => void;
  savedFormValues?: {
    search?: string;
    assignedTo?: number;
    buildingId?: number;
  };
  onSaveFormValues?: (values: {
    search?: string;
    assignedTo?: number;
    buildingId?: number;
  }) => void;
}

const TaskBoardFilter = ({ onClose, savedFormValues, onSaveFormValues }: TaskBoardFilterProps) => {
  const { filters, setFilters, resetPagination } =
    useTaskBoardContext();

  // Initialize form with saved values or current filters
  const initialValues: TaskFilterForm = savedFormValues && Object.keys(savedFormValues).length > 0
    ? {
        search: savedFormValues.search || undefined,
        assignedTo: savedFormValues.assignedTo || undefined,
        buildingId: savedFormValues.buildingId || undefined,
      }
    : {
        search: filters?.search || undefined,
        assignedTo: filters?.assignedTo || undefined,
        buildingId: filters?.buildingId || undefined,
      };

  const form = useForm<TaskFilterForm>({
    defaultValues: initialValues,
  });

  // Sync form when saved values change (e.g., when dialog reopens)
  useEffect(() => {
    if (savedFormValues && Object.keys(savedFormValues).length > 0) {
      form.reset({
        search: savedFormValues.search || undefined,
        assignedTo: savedFormValues.assignedTo || undefined,
        buildingId: savedFormValues.buildingId || undefined,
      });
    } else {
      // If no saved values, sync with current filters
      form.reset({
        search: filters?.search || undefined,
        assignedTo: filters?.assignedTo || undefined,
        buildingId: filters?.buildingId || undefined,
      });
    }
  }, [savedFormValues, filters, form]);

  const selectedUserId = form.watch("assignedTo");

  const { employeeList } = useEmployeeList();
  const { buildings, buildingLoading } = useBuildingsByUser(selectedUserId);

  const onSubmit = (data: TaskFilterForm) => {
    const filteredData = {
      search: data.search || undefined,
      assignedTo: data.assignedTo || undefined,
      buildingId: data.buildingId || undefined,
    };

    // Save form values to parent component
    onSaveFormValues?.(data);
    resetPagination();
    setFilters(filteredData);
    onClose?.();
  };

  const fields = TaskBoardFilterFields.map((f) => {
    if (f.name === "assignedTo") {
      return {
        ...f,
        options: employeeList,
        onChange: () => {
          form.setValue("buildingId", undefined);
        },
      };
    }

    if (f.name === "buildingId") {
      return {
        ...f,
        options: buildings,
        disabled: !selectedUserId || buildingLoading,
      };
    }

    return f;
  });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-4"
      >
        {/* Filter Fields - Each in separate row */}
        <div className="space-y-4">
          {/* Search Field */}
          <div className="w-full">
            <GenericFormRenderer 
              form={form} 
              fields={fields.filter(f => f.name === "search")} 
            />
          </div>
          
          {/* Assigned To Field */}
          <div className="w-full">
            <GenericFormRenderer 
              form={form} 
              fields={fields.filter(f => f.name === "assignedTo")} 
            />
          </div>
          
          {/* Building Field */}
          <div className="w-full">
            <GenericFormRenderer 
              form={form} 
              fields={fields.filter(f => f.name === "buildingId")} 
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <Button
            size="sm"
            type="submit"
            className="h-9 px-4 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
          >
            <Search className="h-4 w-4 mr-2" />
            Apply Filters
          </Button>
          <Button
            size="sm"
            variant="outline"
            type="button"
            className="h-9 px-4 border-slate-200 hover:bg-slate-50"
            onClick={() => {
              const clearedValues = {
                search: undefined,
                assignedTo: undefined,
                buildingId: undefined,
              };
              // Clear saved form values in parent
              onSaveFormValues?.(clearedValues);
              form.reset(clearedValues);
              resetPagination();
              setFilters({
                search: "",
                assignedTo: undefined,
                buildingId: undefined,
              });
              onClose?.();
            }}
          >
            <X className="h-4 w-4 mr-2" />
            Clear
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default TaskBoardFilter;
