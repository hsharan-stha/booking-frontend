import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useForm, FormProvider } from "react-hook-form";
import {
  useAddTask,
  useDeleteAtachment,
  useUpdateTaskDetails,
} from "@/components/ApiCall/Api";
import { GenericFormRenderer } from "@/components/form/GenericFormRenderer";
import { TaskFormFields } from "./fields";
import { FieldConfig } from "@/components/form/types";
import { useEmployeeList } from "@/hooks/useEmployeeList";
import { AttachmentResponse, TaskRequest, TaskResponseData } from "./types";
import { FileText, X } from "lucide-react";
import { useBuildingsByUser } from "@/hooks/useBuildingByUser";
import { useTaskBoardContext } from "@/components/ContextApi/TaskBoardContext";

interface TaskDialogProps {
  mode: "create" | "edit";
  open: boolean;
  onClose: () => void;
  task?: TaskResponseData | null;
}

export default function TaskFormDialog({
  mode,
  open,
  onClose,
  task,
}: TaskDialogProps) {
  const isEdit = mode === "edit";
  const [existingAttachments, setExistingAttachments] = useState<
    AttachmentResponse[]
  >([]);

  const { taskStatuses, refetchTasks, resetPagination } = useTaskBoardContext();

  const { employeeList } = useEmployeeList();
  const addTaskMutate = useAddTask();
  const deleteAttachmentMutate = useDeleteAtachment();
  const updateTaskDetailsMutate = useUpdateTaskDetails(task?.id);

  const form = useForm<TaskRequest>({
    defaultValues: {
      title: "",
      description: "",
      assignedTo: undefined,
      taskStatusId: null,
      buildingId: null,
      priority: "MEDIUM",
    },
  });

  const selectedUserId = form.watch("assignedTo");

  const { buildings } = useBuildingsByUser(selectedUserId);

  useEffect(() => {
    if (mode === "edit" && task) {
      form.reset({
        title: task.title,
        description: task.description,
        assignedTo: task.assignedTo || undefined,
        taskStatusId: task.taskStatusId,
        buildingId: task.buildingId,
        priority: task.priority || "MEDIUM",
      });

      setExistingAttachments(task.attachmentResponsePojoList || []);
    }

    if (mode === "create") {
      form.reset({
        title: "",
        description: "",
        assignedTo: undefined,
        taskStatusId: null,
        buildingId: null,
        priority: "MEDIUM",
      });
      setExistingAttachments([]);
    }
  }, [task, mode]);

  const handleSubmit = form.handleSubmit((values) => {
    if (isEdit && task) {
      const fd = new FormData();
      
      fd.append("title", values.title ?? "");
      fd.append("description", values.description ?? "");
      fd.append("assignedTo", String(values.assignedTo ?? ""));
      fd.append("taskStatusId", String(values.taskStatusId ?? ""));
      fd.append("buildingId", String(values.buildingId ?? ""));
      fd.append("priority", values.priority || "MEDIUM");
      
      // handle files
      if (values.file && Array.isArray(values.file)) {
        values.file.forEach((f, i) => {
          fd.append(`attachmentRequestPojoList[${i}].file`, f);
        });
      }
      console.log(fd);

      updateTaskDetailsMutate.mutate(fd, {
        onSuccess: () => {
          resetPagination();
          refetchTasks();
          onClose();
        },
      });
    } else {
      const fd = new FormData();

      fd.append("title", values.title ?? "");
      fd.append("description", values.description ?? "");
      fd.append("assignedTo", String(values.assignedTo ?? ""));
      fd.append("taskStatusId", String(values.taskStatusId ?? ""));
      fd.append("buildingId", String(values.buildingId ?? ""));
      fd.append("priority", values.priority || "MEDIUM");

      // handle files
      if (values.file && Array.isArray(values.file)) {
        values.file.forEach((f, i) => {
          fd.append(`attachmentRequestPojoList[${i}].file`, f);
        });
      }

      addTaskMutate.mutate(fd, {
        onSuccess: () => {
          resetPagination();
          refetchTasks();
          onClose();
        },
      });
    }
  });

  const handleDeleteAttachment = (data: AttachmentResponse) => {
    // console.log(data);
    deleteAttachmentMutate.mutate(
      { id: data.id },
      {
        onSuccess: () => {
          setExistingAttachments((prev) =>
            prev.filter((f) => f.id !== data.id)
          );
          resetPagination();
          refetchTasks();
        },
      }
    );
  };

  const statusList = taskStatuses.map((stat) => ({
    value: stat.id,
    label: `${stat.name}`,
  }));

  const dynamicFields: FieldConfig[] = TaskFormFields.filter(
    (f) => f.name !== "file"
  ).map((f) => {
    const field: FieldConfig = { ...f, name: String(f.name) };

    if (field.name === "assignedTo") {
      return {
        ...field,
        options: employeeList,
        onChange: () => {
          form.setValue("buildingId", null);
        },
      };
    }
    if (field.name === "buildingId") {
      return { ...field, options: buildings };
    }
    if (field.name === "taskStatusId") {
      return { ...field, options: statusList };
    }
    return field;
  });

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="w-full max-w-4xl sm:max-w-3xl md:max-w-4xl max-h-[90vh] overflow-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-md font-semibold">
            {isEdit ? "Edit Task" : "Add New Task"}
          </DialogTitle>
        </DialogHeader>

        <FormProvider {...form}>
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-9 gap-4 sm:gap-6"
          >
            {/* LEFT SIDE: main form (exclude file & comment) */}
            <div className="flex flex-col gap-4 md:col-span-5">
              <GenericFormRenderer form={form} fields={dynamicFields} />
            </div>

            {/* RIGHT SIDE */}
            <div className="flex flex-col gap-4 sm:gap-6 md:col-span-4 bg-accent px-4 rounded-md">
              {/* Existing attachments (edit only) */}
              {isEdit && existingAttachments.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold">
                    Existing Attachments
                  </h4>

                  {existingAttachments.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between gap-3 rounded-md border bg-white px-3"
                    >
                      <div className="flex gap-4 overflow-x-hidden">
                        <FileText className="h-4 w-4 text-blue-500 shrink-0" />
                        <span className="truncate text-xs font-medium ">
                          {file.title}
                        </span>
                      </div>

                      <Button
                        size="icon"
                        variant="ghost"
                        type="button"
                        disabled={deleteAttachmentMutate.isPending}
                        onClick={() => handleDeleteAttachment(file)}
                      >
                        <X className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Empty state / helper when no files */}
              {(!isEdit || existingAttachments.length === 0) && (
                <div className="flex flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-slate-300 bg-accent/60 px-3 py-4 text-center">
                  <FileText className="mb-1 h-5 w-5 text-slate-500" />
                  <p className="text-xs font-medium text-slate-700">
                    No attachments yet
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Use the upload field below to attach images, PDFs or other
                    supporting documents.
                  </p>
                </div>
              )}

              {/* File upload field */}
              <GenericFormRenderer
                form={form}
                fields={TaskFormFields.filter((f) => f.name === "file")}
              />
            </div>

            {/* Footer */}
            <div className="col-span-1 md:col-span-9 flex flex-col sm:flex-row justify-end gap-3">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit">
                {isEdit ? "Save Changes" : "Save Task"}
              </Button>
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
