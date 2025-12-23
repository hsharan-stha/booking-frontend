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
import { Textarea } from "@/components/ui/textarea";
import {
  useGetAllServiceTypes,
  useAddServiceType,
  useUpdateServiceType,
  useDeleteServiceType,
} from "@/components/ApiCall/Api";
import { ServiceTypeModel, ServiceType, StaffSkill } from "../../BookingManagement/types";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import Table from "@/components/Table/Table";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/components/constants/QueryKeys/queryKeys";

const ServiceTypeManagement = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceTypeModel | null>(null);
  const [formData, setFormData] = useState<Partial<ServiceTypeModel>>({
    name: "",
    code: ServiceType.GENERAL,
    description: "",
    basePrice: 0,
    durationMinutes: 60,
    requiredSkills: [],
    requiredInventory: [],
  });

  const queryClient = useQueryClient();
  const { data: serviceTypes, refetch } = useGetAllServiceTypes();
  const addServiceType = useAddServiceType();
  const updateServiceType = useUpdateServiceType(selectedService?.id);
  const deleteServiceType = useDeleteServiceType(undefined);

  const handleOpenDialog = (service?: ServiceTypeModel) => {
    if (service) {
      setSelectedService(service);
      setFormData({
        name: service.name,
        code: service.code,
        description: service.description || "",
        basePrice: service.basePrice,
        durationMinutes: service.durationMinutes,
        requiredSkills: service.requiredSkills || [],
        requiredInventory: service.requiredInventory || [],
      });
    } else {
      setSelectedService(null);
      setFormData({
        name: "",
        code: ServiceType.GENERAL,
        description: "",
        basePrice: 0,
        durationMinutes: 60,
        requiredSkills: [],
        requiredInventory: [],
      });
    }
    setIsOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.basePrice || !formData.durationMinutes) {
      toast.error("Please fill in all required fields");
      return;
    }

    const payload = {
      ...formData,
      basePrice: Number(formData.basePrice),
      durationMinutes: Number(formData.durationMinutes),
    };

    if (selectedService) {
      updateServiceType.mutate(payload as any, {
        onSuccess: () => {
          toast.success("Service type updated successfully");
          setIsOpen(false);
          refetch();
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "Failed to update service type");
        },
      });
    } else {
      addServiceType.mutate(payload as any, {
        onSuccess: () => {
          toast.success("Service type created successfully");
          setIsOpen(false);
          refetch();
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "Failed to create service type");
        },
      });
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("Are you sure you want to delete this service type?")) return;

    deleteServiceType.mutate(
      { id } as any,
      {
        onSuccess: () => {
          toast.success("Service type deleted successfully");
          refetch();
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "Failed to delete service type");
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
      header: "Name",
      accessorKey: "name",
    },
    {
      header: "Type",
      accessorKey: "code",
    },
    {
      header: "Price",
      accessorKey: "basePrice",
      cell: ({ row }: any) => `$${row.original.basePrice}`,
    },
    {
      header: "Duration",
      accessorKey: "durationMinutes",
      cell: ({ row }: any) => `${row.original.durationMinutes} min`,
    },
    {
      header: "Required Skills",
      accessorKey: "requiredSkills",
      cell: ({ row }: any) => (row.original.requiredSkills || []).join(", ") || "None",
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
            Service Type Management
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-muted-foreground">
            Manage service types, pricing, and requirements
          </p>
        </div>
        <Button onClick={() => handleOpenDialog()}>
          <Plus className="h-4 w-4 mr-2" />
          Add Service Type
        </Button>
      </div>

      <div className="bg-white dark:bg-card rounded-lg border border-slate-200 dark:border-border">
        <Table
          data={serviceTypes?.data || []}
          columns={columns}
          isLoading={false}
        />
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedService ? "Edit Service Type" : "Add Service Type"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., General Service"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Service Type</label>
              <select
                className="w-full rounded-md border border-slate-200 dark:border-border bg-white dark:bg-card px-3 py-2 text-sm"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value as ServiceType })}
              >
                <option value={ServiceType.GENERAL}>General</option>
                <option value={ServiceType.OIL_CHANGE}>Oil Change</option>
                <option value={ServiceType.REPAIR}>Repair</option>
                <option value={ServiceType.FULL_SERVICE}>Full Service</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Service description..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Base Price ($)</label>
                <Input
                  type="number"
                  value={formData.basePrice}
                  onChange={(e) => setFormData({ ...formData, basePrice: Number(e.target.value) })}
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Duration (minutes)</label>
                <Input
                  type="number"
                  value={formData.durationMinutes}
                  onChange={(e) => setFormData({ ...formData, durationMinutes: Number(e.target.value) })}
                  min="1"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Required Skills</label>
              <div className="flex gap-2 mt-2">
                {Object.values(StaffSkill).map((skill) => (
                  <label key={skill} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={(formData.requiredSkills || []).includes(skill)}
                      onChange={(e) => {
                        const skills = formData.requiredSkills || [];
                        if (e.target.checked) {
                          setFormData({ ...formData, requiredSkills: [...skills, skill] });
                        } else {
                          setFormData({
                            ...formData,
                            requiredSkills: skills.filter((s) => s !== skill),
                          });
                        }
                      }}
                    />
                    <span className="text-sm">{skill}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {selectedService ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ServiceTypeManagement;

