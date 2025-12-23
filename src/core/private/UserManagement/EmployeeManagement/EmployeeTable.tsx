import { CellContext, Row } from "@tanstack/react-table";
import { Pencil } from "lucide-react";
import { useState, useEffect } from "react";
import { useGetStaff, useUpdateStaff } from "@/components/ApiCall/Api";
import Table from "@/components/Table/Table";
import TableCellFormatter from "@/helper/TableCellFormatter";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { GenericFormRenderer } from "@/components/form/GenericFormRenderer";
import { useForm } from "react-hook-form";
import { useActiveRoles } from "./ActiveRolesContext";
import { useBranches } from "@/hooks/useBranches";
import { FieldConfig } from "@/components/form/types";
import { EmployeeFormFields } from "./fields";
import { Employee } from "./types";

const EmployeeTable = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<Employee | null>(null);

  const { data, refetch } = useGetStaff();
  const updateUserData = useUpdateStaff(selectedUser?.id ?? undefined);

  const { activeRoles } = useActiveRoles();
  const { branches } = useBranches();

  const form = useForm({
    defaultValues: {
      // branch: [],
      // roleList: [],
    },
  });

  // When selectedUser changes, populate the form
  useEffect(() => {
    if (selectedUser) {
      form.reset({
        firstName: selectedUser.firstName,
        middleName: selectedUser.middleName,
        lastName: selectedUser.lastName,
        username: selectedUser.username,
        email: selectedUser.email,
        roleList: selectedUser.roleList,
        buildingList: selectedUser.buildingList,
      });
    }
  }, [selectedUser]);

  const handleEditUser = (user: Employee) => {
    setSelectedUser(user);
    setIsOpen(true);
  };

  const onSubmit = (data: any) => {
    if (!selectedUser?.id) return;

    const payload = {
      ...data,
      // branch: Number(data.branch),
      buildingList: data.buildingList?.map((b: string | number) => Number(b)),
      roleList: data.roleList.map((r: string | number) => Number(r)),
    };

    updateUserData.mutate(payload, {
      onSuccess: () => {
        form.reset();
        setIsOpen(false);
        setSelectedUser(null);
        refetch();
      },
    });
  };

  const dynamicFields: FieldConfig[] = EmployeeFormFields.filter(
    (f) => f.name !== "password"
  ).map((f) => {
    const field: FieldConfig = { ...f, name: String(f.name) };

    if (field.name === "roleList") {
      return { ...field, options: activeRoles };
    }

    if (field.name === "buildingList") {
      return { ...field, options: branches };
    }

    return field;
  });

  const columns = [
    {
      header: "S.No",
      cell: ({ row }: { row: Row<Employee> }) => row.index + 1,
    },
    {
      accessorKey: "id",
      header: "Employee Id",
      cell: ({ row }: { row: Row<Employee> }) => (
        <TableCellFormatter value={row.original.id} />
      ),
    },
    {
      accessorFn: (row: Employee) =>
        `${row.firstName} ${row.middleName ? row.middleName + " " : ""}${
          row.lastName
        }`.trim(),
      id: "fullName",
      header: "Full Name",
      cell: ({ getValue }: CellContext<Employee, string>) => (
        <TableCellFormatter value={getValue()} />
      ),
    },
    {
      accessorKey: "username",
      header: "Username",
      cell: ({ row }: { row: Row<Employee> }) => (
        <TableCellFormatter value={row.original.username} />
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }: { row: Row<Employee> }) => (
        <TableCellFormatter value={row.original.email} />
      ),
    },
    {
      header: "Actions",
      cell: ({ row }: { row: Row<Employee> }) => {
        const user = row.original;
        return (
          <Button size="sm" onClick={() => handleEditUser(user)}>
            <Pencil size={18} />
          </Button>
        );
      },
    },
  ];

  return (
    <div>
      <Table
        columns={columns}
        getData={async () => data?.data ?? []}
        pageSize={10}
      />

      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) {
            form.reset();
            setSelectedUser(null);
          }
        }}
      >
        <DialogContent className="max-h-[90vh] min-w-[60vw] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Update Employee</DialogTitle>
            <DialogClose />
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <GenericFormRenderer form={form} fields={dynamicFields} />
              </div>

              <DialogFooter>
                <Button type="submit">
                  {updateUserData.isPending ? "Updating...." : "Update"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EmployeeTable;
