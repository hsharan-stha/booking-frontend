import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Row } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";
import Table from "@/components/Table/Table";
import { Button } from "@/components/ui/button";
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
  useAddCategory,
  useDeleteCategory,
  useGetAllCategory,
  useUpdateCategory,
} from "@/components/ApiCall/Api";
import { CategoryRequest, CategoryResponse } from "./types";
import { CategoryFormFields } from "./fields";

const CategoryManagement = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<CategoryResponse | null>(
    null
  );

  const { data: fetchedCategory, refetch } = useGetAllCategory();
  const { mutate: addCategory, isPending: pendingAdd } = useAddCategory();
  const { mutate: updateCategory, isPending: pendingUpdate } = useUpdateCategory(
    selectedCategory?.id
  );
  const { mutate: deleteCategory, isPending: pendingDelete } =
    useDeleteCategory();

  const isEditMode = !!selectedCategory;

  const form = useForm<CategoryRequest>({
    defaultValues: {
      name: "",
    },
  });

  useEffect(() => {
    if (!isFormOpen) return;

    if (selectedCategory) {
      form.reset({
        name: selectedCategory.name,
      });
    } else {
      form.reset({
        name: "",
      });
    }
  }, [selectedCategory, isFormOpen, form]);

  const onSubmit = (data: CategoryRequest) => {
    if (isEditMode && selectedCategory) {
      updateCategory(data, {
        onSuccess: () => {
          closeForm();
        },
      });
    } else {
      addCategory(data, {
        onSuccess: () => {
          closeForm();
        },
      });
    }
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setSelectedCategory(null);
    form.reset();
    refetch();
  };

  const handleDelete = () => {
    if (!selectedCategory) return;

    deleteCategory(
      { id: selectedCategory.id },
      {
        onSuccess: () => {
          setOpenDeleteDialog(false);
          setSelectedCategory(null);
          refetch();
        },
      }
    );
  };

  const columns = [
    {
      header: "S.No",
      cell: ({ row }: { row: Row<CategoryResponse> }) => row.index + 1,
    },
    {
      accessorKey: "name",
      header: "Category Name",
      cell: ({ row }: { row: Row<CategoryResponse> }) => (
        <TableCellFormatter value={row.original.name} />
      ),
    },
    {
      header: "Actions",
      cell: ({ row }: { row: Row<CategoryResponse> }) => (
        <div className="space-x-2">
          <Button
            size="sm"
            onClick={() => {
              setSelectedCategory(row.original);
              setIsFormOpen(true);
            }}
          >
            <Pencil size={16} />
          </Button>

          <Button
            size="sm"
            variant="destructive"
            onClick={() => {
              setSelectedCategory(row.original);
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
            Category Management
          </h1>
          <p className="text-muted-foreground text-sm">
            Create, update, and organize categories efficiently.
          </p>
        </header>

        <Button
          onClick={() => {
            setSelectedCategory(null);
            setIsFormOpen(true);
          }}
        >
          Add Category
        </Button>
      </div>

      <Table
        columns={columns}
        getData={async () => fetchedCategory?.data ?? []}
        pageSize={10}
        enablePagination={false}
      />

      <Dialog
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);

          if (!open) {
            form.reset();
            setSelectedCategory(null);
          }
        }}
      >
        <DialogContent className="min-w-[60vw]">
          <DialogHeader>
            <DialogTitle>
              {isEditMode ? "Update Category" : "Add Category"}
            </DialogTitle>
            <DialogClose />
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-2 gap-3">
                <GenericFormRenderer form={form} fields={CategoryFormFields} />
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
              Are you sure you want to remove this category?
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

export default CategoryManagement;

