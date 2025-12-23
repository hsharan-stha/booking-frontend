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
  useGetAllInventory,
  useAddInventoryItem,
  useUpdateInventoryItem,
  useDeleteInventoryItem,
  useGetLowStockInventory,
} from "@/components/ApiCall/Api";
import { InventoryItem } from "../../BookingManagement/types";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, AlertTriangle } from "lucide-react";
import Table from "@/components/Table/Table";
import { useBranches } from "@/hooks/useBranches";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const InventoryManagement = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [formData, setFormData] = useState<Partial<InventoryItem>>({
    name: "",
    description: "",
    category: "",
    quantity: 0,
    minimumThreshold: 0,
    unit: "pieces",
    price: 0,
    buildingId: undefined,
  });

  const { branches } = useBranches();
  const { data: inventoryItems, refetch } = useGetAllInventory();
  const { data: lowStockItems } = useGetLowStockInventory();
  const addInventoryItem = useAddInventoryItem();
  const updateInventoryItem = useUpdateInventoryItem(selectedItem?.id);
  const deleteInventoryItem = useDeleteInventoryItem(undefined);

  const handleOpenDialog = (item?: InventoryItem) => {
    if (item) {
      setSelectedItem(item);
      setFormData({
        name: item.name,
        description: item.description || "",
        category: item.category || "",
        quantity: item.quantity,
        minimumThreshold: item.minimumThreshold,
        unit: item.unit,
        price: item.price || 0,
        buildingId: item.buildingId,
      });
    } else {
      setSelectedItem(null);
      setFormData({
        name: "",
        description: "",
        category: "",
        quantity: 0,
        minimumThreshold: 0,
        unit: "pieces",
        price: 0,
        buildingId: branches[0]?.value,
      });
    }
    setIsOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name || formData.quantity === undefined || formData.minimumThreshold === undefined) {
      toast.error("Please fill in all required fields");
      return;
    }

    const payload = {
      ...formData,
      quantity: Number(formData.quantity),
      minimumThreshold: Number(formData.minimumThreshold),
      price: formData.price ? Number(formData.price) : undefined,
      buildingId: formData.buildingId ? Number(formData.buildingId) : undefined,
    };

    if (selectedItem) {
      updateInventoryItem.mutate(payload as any, {
        onSuccess: () => {
          toast.success("Inventory item updated successfully");
          setIsOpen(false);
          refetch();
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "Failed to update inventory item");
        },
      });
    } else {
      addInventoryItem.mutate(payload as any, {
        onSuccess: () => {
          toast.success("Inventory item created successfully");
          setIsOpen(false);
          refetch();
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "Failed to create inventory item");
        },
      });
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("Are you sure you want to delete this inventory item?")) return;

    deleteInventoryItem.mutate(
      { id } as any,
      {
        onSuccess: () => {
          toast.success("Inventory item deleted successfully");
          refetch();
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "Failed to delete inventory item");
        },
      }
    );
  };

  const isLowStock = (item: InventoryItem) => item.quantity <= item.minimumThreshold;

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
      header: "Category",
      accessorKey: "category",
    },
    {
      header: "Quantity",
      accessorKey: "quantity",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-2">
          <span>{row.original.quantity} {row.original.unit}</span>
          {isLowStock(row.original) && (
            <Badge variant="destructive" className="text-xs">
              <AlertTriangle className="h-3 w-3 mr-1" />
              Low Stock
            </Badge>
          )}
        </div>
      ),
    },
    {
      header: "Min Threshold",
      accessorKey: "minimumThreshold",
      cell: ({ row }: any) => `${row.original.minimumThreshold} ${row.original.unit}`,
    },
    {
      header: "Price",
      accessorKey: "price",
      cell: ({ row }: any) => row.original.price ? `$${row.original.price}` : "-",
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
            Inventory Management
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-muted-foreground">
            Manage spare parts and service items inventory
          </p>
        </div>
        <Button onClick={() => handleOpenDialog()}>
          <Plus className="h-4 w-4 mr-2" />
          Add Inventory Item
        </Button>
      </div>

      {lowStockItems?.data && lowStockItems.data.length > 0 && (
        <Card className="mb-6 border-orange-200 bg-orange-50 dark:bg-orange-950">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-300">
              <AlertTriangle className="h-5 w-5" />
              Low Stock Alert
            </CardTitle>
            <CardDescription>
              {lowStockItems.data.length} item(s) are below minimum threshold
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {lowStockItems.data.map((item) => (
                <Badge key={item.id} variant="destructive">
                  {item.name}: {item.quantity} {item.unit} (min: {item.minimumThreshold})
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="bg-white dark:bg-card rounded-lg border border-slate-200 dark:border-border">
        <Table
          data={inventoryItems?.data || []}
          columns={columns}
          isLoading={false}
        />
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedItem ? "Edit Inventory Item" : "Add Inventory Item"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Engine Oil 10W-30"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Category</label>
                <Input
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g., Oil, Parts, Tools"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Unit</label>
                <select
                  className="w-full rounded-md border border-slate-200 dark:border-border bg-white dark:bg-card px-3 py-2 text-sm"
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                >
                  <option value="pieces">Pieces</option>
                  <option value="liters">Liters</option>
                  <option value="kg">Kilograms</option>
                  <option value="boxes">Boxes</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Item description..."
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium">Quantity</label>
                <Input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                  min="0"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Min Threshold</label>
                <Input
                  type="number"
                  value={formData.minimumThreshold}
                  onChange={(e) => setFormData({ ...formData, minimumThreshold: Number(e.target.value) })}
                  min="0"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Price ($)</label>
                <Input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Building (Optional)</label>
              <select
                className="w-full rounded-md border border-slate-200 dark:border-border bg-white dark:bg-card px-3 py-2 text-sm"
                value={formData.buildingId || ""}
                onChange={(e) => setFormData({ ...formData, buildingId: e.target.value ? Number(e.target.value) : undefined })}
              >
                <option value="">All Buildings</option>
                {branches.map((branch) => (
                  <option key={branch.value} value={branch.value}>
                    {branch.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {selectedItem ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InventoryManagement;

