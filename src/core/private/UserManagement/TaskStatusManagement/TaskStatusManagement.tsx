import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Row } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";
import Table from "@/components/Table/Table";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { GenericFormRenderer } from "@/components/form/GenericFormRenderer";
import TableCellFormatter from "@/helper/TableCellFormatter";
import {
  useAddTaskStatus,
  useDeleteTaskStatus,
  useGetAllTaskStatus,
  useUpdateTaskStatus,
  useGetAllCategory,
} from "@/components/ApiCall/Api";
import { TaskStatus } from "@/core/private/TaskManagement/types";
import { TaskStatusFormFields } from "./fields";
import { useQueryClient } from "@tanstack/react-query";
import { API_ENDPOINTS } from "@/components/constants/ApiEndpoints/apiEndpoints";
import { FieldConfig } from "@/components/form/types";

const TaskStatusManagement = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<TaskStatus | null>(
    null
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const { data: fetchedStatus, refetch } = useGetAllTaskStatus();
  const { data: categoriesData } = useGetAllCategory();
  const { mutate: addStatus, isPending: pendingAdd } = useAddTaskStatus();
  const { mutate: updateStatus, isPending: pendingUpdate } = useUpdateTaskStatus(
    selectedStatus?.id
  );
  const { mutate: deleteStatus, isPending: pendingDelete } =
    useDeleteTaskStatus();

  const isEditMode = !!selectedStatus;

  const categories = categoriesData?.data || [];
  const categoryOptions = categories.map((cat) => ({
    value: cat.id,
    label: cat.name,
  }));

  const form = useForm<{ name: string; categoryId?: number | null; sortingNumber?: number | null }>({
    defaultValues: {
      name: "",
      categoryId: null,
      sortingNumber: null,
    },
  });

  useEffect(() => {
    if (!isFormOpen) return;

    if (selectedStatus) {
      form.reset({
        name: selectedStatus.name,
        categoryId: selectedStatus.categoryId || null,
        sortingNumber: selectedStatus.sortingNumber || null,
      });
    } else {
      form.reset({
        name: "",
        categoryId: null,
        sortingNumber: null,
      });
    }
  }, [selectedStatus, isFormOpen, form]);

  const onSubmit = (data: { name: string; categoryId?: number | null; sortingNumber?: number | null }) => {
    if (isEditMode && selectedStatus) {
      updateStatus(data, {
        onSuccess: () => {
          // Invalidate task status queries to refresh TaskBoard
          queryClient.invalidateQueries({
            queryKey: [API_ENDPOINTS.TASK_MANAGEMENT.TASKS_STATUS.GET_STATUS],
          });
          closeForm();
        },
      });
    } else {
      addStatus(data, {
        onSuccess: () => {
          // Invalidate task status queries to refresh TaskBoard
          queryClient.invalidateQueries({
            queryKey: [API_ENDPOINTS.TASK_MANAGEMENT.TASKS_STATUS.GET_STATUS],
          });
          closeForm();
        },
      });
    }
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setSelectedStatus(null);
    form.reset();
    refetch();
  };

  const handleDelete = () => {
    if (!selectedStatus) return;

    deleteStatus(
      { id: selectedStatus.id },
      {
        onSuccess: () => {
          // Invalidate task status queries to refresh TaskBoard
          queryClient.invalidateQueries({
            queryKey: [API_ENDPOINTS.TASK_MANAGEMENT.TASKS_STATUS.GET_STATUS],
          });
          setOpenDeleteDialog(false);
          setSelectedStatus(null);
          refetch();
        },
      }
    );
  };

  // Filter task statuses by selected category
  const filteredStatuses = fetchedStatus?.data?.filter((status) => {
    if (selectedCategoryId === null) return true;
    return status.categoryId === selectedCategoryId;
  }) ?? [];

  const columns = [
    {
      header: "S.No",
      cell: ({ row }: { row: Row<TaskStatus> }) => row.index + 1,
    },
    {
      accessorKey: "name",
      header: "Status Name",
      cell: ({ row }: { row: Row<TaskStatus> }) => (
        <TableCellFormatter value={row.original.name} />
      ),
    },
    {
      accessorKey: "categoryName",
      header: "Category",
      cell: ({ row }: { row: Row<TaskStatus> }) => (
        <TableCellFormatter value={row.original.categoryName || "—"} />
      ),
    },
    {
      accessorKey: "sortingNumber",
      header: "Order",
      cell: ({ row }: { row: Row<TaskStatus> }) => (
        <TableCellFormatter value={row.original.sortingNumber ?? "—"} />
      ),
    },
    {
      header: "Actions",
      cell: ({ row }: { row: Row<TaskStatus> }) => (
        <div className="space-x-2">
          <Button
            size="sm"
            onClick={() => {
              setSelectedStatus(row.original);
              setIsFormOpen(true);
            }}
          >
            <Pencil size={16} />
          </Button>

          <Button
            size="sm"
            variant="destructive"
            onClick={() => {
              setSelectedStatus(row.original);
              setOpenDeleteDialog(true);
            }}
          >
            <Trash2 color="white" size={15} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="flex justify-between">
        <header>
          <h1 className="text-2xl font-bold text-foreground">
            Task Status Management
          </h1>
          <p className="text-muted-foreground text-sm">
            Create, update, and organize task statuses efficiently.
          </p>
        </header>

        <Button
          onClick={() => {
            setSelectedStatus(null);
            setIsFormOpen(true);
          }}
        >
          Add Status
        </Button>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-3 mb-4">
        <label className="text-sm font-medium text-foreground">Filter by Category:</label>
        <Select
          value={selectedCategoryId ? String(selectedCategoryId) : "all"}
          onValueChange={(value) => {
            if (value === "all") {
              setSelectedCategoryId(null);
            } else {
              setSelectedCategoryId(Number(value));
            }
          }}
        >
          <SelectTrigger className="w-[250px]">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categoryOptions.map((category) => (
              <SelectItem key={category.value} value={String(category.value)}>
                {category.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Table
        columns={columns}
        getData={async () => filteredStatuses}
        pageSize={10}
        enablePagination={false}
      />

      <Dialog
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);

          if (!open) {
            form.reset();
            setSelectedStatus(null);
          }
        }}
      >
        <DialogContent className="min-w-[60vw]">
          <DialogHeader>
            <DialogTitle>
              {isEditMode ? "Update Status" : "Add Status"}
            </DialogTitle>
            <DialogClose />
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-2 gap-3">
                {TaskStatusFormFields.map((field) => {
                  const fieldConfig: FieldConfig = { ...field };
                  if (field.name === "categoryId") {
                    fieldConfig.options = categoryOptions;
                  }
                  return (
                    <GenericFormRenderer
                      key={field.name}
                      form={form}
                      fields={[fieldConfig]}
                    />
                  );
                })}
              </div>

              <DialogFooter className="justify-center">
                <Button type="submit">
                  {pendingAdd
                    ? "Saving..."
                    : pendingUpdate
                    ? "Updating..."
                    : isEditMode
                    ? "Update"
                    : "Add"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog open={openDeleteDialog} onOpenChange={setOpenDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Remove</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove this status?
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpenDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              className="text-white"
            >
              {pendingDelete ? "Removing..." : "Yes, Remove"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TaskStatusManagement;

