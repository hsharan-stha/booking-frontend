import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  useGetAllServiceSlots,
  useAddServiceSlot,
  useUpdateServiceSlot,
  useDeleteServiceSlot,
} from "@/components/ApiCall/Api";
import { ServiceSlot } from "../../BookingManagement/types";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import Table from "@/components/Table/Table";
import { useBranches } from "@/hooks/useBranches";
import { format } from "date-fns";

const ServiceSlotManagement = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<ServiceSlot | null>(null);
  const [formData, setFormData] = useState<Partial<ServiceSlot>>({
    date: format(new Date(), "yyyy-MM-dd"),
    startTime: "09:00",
    endTime: "10:00",
    totalSpots: 1,
    availableSpots: 1,
    buildingId: 0,
  });

  const { branches } = useBranches();
  const { data: serviceSlots, refetch } = useGetAllServiceSlots();
  const addServiceSlot = useAddServiceSlot();
  const updateServiceSlot = useUpdateServiceSlot(selectedSlot?.id);
  const deleteServiceSlot = useDeleteServiceSlot(undefined);

  const handleOpenDialog = (slot?: ServiceSlot) => {
    if (slot) {
      setSelectedSlot(slot);
      setFormData({
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        totalSpots: slot.totalSpots,
        availableSpots: slot.availableSpots,
        buildingId: slot.buildingId,
      });
    } else {
      setSelectedSlot(null);
      setFormData({
        date: format(new Date(), "yyyy-MM-dd"),
        startTime: "09:00",
        endTime: "10:00",
        totalSpots: 1,
        availableSpots: 1,
        buildingId: branches[0]?.value || 0,
      });
    }
    setIsOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.date || !formData.startTime || !formData.endTime || !formData.buildingId) {
      toast.error("Please fill in all required fields");
      return;
    }

    const payload = {
      ...formData,
      totalSpots: Number(formData.totalSpots),
      availableSpots: selectedSlot ? Number(formData.availableSpots) : Number(formData.totalSpots),
      buildingId: Number(formData.buildingId),
    };

    if (selectedSlot) {
      updateServiceSlot.mutate(payload as any, {
        onSuccess: () => {
          toast.success("Service slot updated successfully");
          setIsOpen(false);
          refetch();
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "Failed to update service slot");
        },
      });
    } else {
      addServiceSlot.mutate(payload as any, {
        onSuccess: () => {
          toast.success("Service slot created successfully");
          setIsOpen(false);
          refetch();
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "Failed to create service slot");
        },
      });
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("Are you sure you want to delete this service slot?")) return;

    deleteServiceSlot.mutate(
      { id } as any,
      {
        onSuccess: () => {
          toast.success("Service slot deleted successfully");
          refetch();
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "Failed to delete service slot");
        },
      }
    );
  };

  const columns = [
    {
      header: "S.No",
      accessorKey: "id",
      cell: ({ row }: any) => row.index + 1,
    },
    {
      header: "Date",
      accessorKey: "date",
      cell: ({ row }: any) => format(new Date(row.original.date), "MMM d, yyyy"),
    },
    {
      header: "Time",
      accessorKey: "startTime",
      cell: ({ row }: any) => `${row.original.startTime} - ${row.original.endTime}`,
    },
    {
      header: "Building",
      accessorKey: "buildingId",
      cell: ({ row }: any) => {
        const building = branches.find((b) => b.value === row.original.buildingId);
        return building?.label || row.original.buildingId;
      },
    },
    {
      header: "Total Spots",
      accessorKey: "totalSpots",
    },
    {
      header: "Available Spots",
      accessorKey: "availableSpots",
    },
    {
      header: "Actions",
      cell: ({ row }: any) => (
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleOpenDialog(row.original)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDelete(row.original.id)}
            className="text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="h-[calc(100vh-80px)] bg-slate-50 dark:bg-background p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-foreground">
            Service Slot Management
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-muted-foreground">
            Define daily service slots and available spots
          </p>
        </div>
        <Button onClick={() => handleOpenDialog()}>
          <Plus className="h-4 w-4 mr-2" />
          Add Service Slot
        </Button>
      </div>

      <div className="bg-white dark:bg-card rounded-lg border border-slate-200 dark:border-border">
        <Table
          data={serviceSlots?.data || []}
          columns={columns}
          isLoading={false}
        />
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedSlot ? "Edit Service Slot" : "Add Service Slot"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Building</label>
              <select
                className="w-full rounded-md border border-slate-200 dark:border-border bg-white dark:bg-card px-3 py-2 text-sm mt-1"
                value={formData.buildingId}
                onChange={(e) => setFormData({ ...formData, buildingId: Number(e.target.value) })}
              >
                <option value="">Select building</option>
                {branches.map((branch) => (
                  <option key={branch.value} value={branch.value}>
                    {branch.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Date</label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Start Time</label>
                <Input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium">End Time</label>
                <Input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Total Spots</label>
              <Input
                type="number"
                value={formData.totalSpots}
                onChange={(e) => {
                  const total = Number(e.target.value);
                  setFormData({
                    ...formData,
                    totalSpots: total,
                    availableSpots: selectedSlot ? formData.availableSpots : total,
                  });
                }}
                min="1"
              />
            </div>
            {selectedSlot && (
              <div>
                <label className="text-sm font-medium">Available Spots</label>
                <Input
                  type="number"
                  value={formData.availableSpots}
                  onChange={(e) => setFormData({ ...formData, availableSpots: Number(e.target.value) })}
                  min="0"
                  max={formData.totalSpots}
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {selectedSlot ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ServiceSlotManagement;

