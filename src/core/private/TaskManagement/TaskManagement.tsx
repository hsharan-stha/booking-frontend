import Column from "./Column";
import { DndContext, DragOverlay, useSensor, useSensors, MouseSensor, TouchSensor } from "@dnd-kit/core";
import { Button } from "@/components/ui/button";
import { TaskResponseData, TaskPriority } from "./types";
import { GripVertical, FolderKanban, Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import TaskFormDialog from "./TaskFormDialog";
import { useTaskBoardContext } from "@/components/ContextApi/TaskBoardContext";
import { useState, useEffect } from "react";
import TaskBoardFilter from "./TaskBoardFilter";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetAllCategory } from "@/components/ApiCall/Api";
import { PageSizeOptions } from "@/components/Table/TableProps";

const TaskManagement = () => {
  const [activeId, setActiveId] = useState<number | null>(null);
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);
  const [savedFilterFormValues, setSavedFilterFormValues] = useState<{
    search?: string;
    assignedTo?: number;
    buildingId?: number;
  }>({});
  const { data: categoriesData } = useGetAllCategory();
  const categories = categoriesData?.data || [];

  const {
    columns,
    openCreateTask,
    setOpenCreateTask,
    handleDragEndApi,
    editTask,
    closeEditTask,
    categoryId,
    setCategoryId,
    filters,
    limit,
    setLimit,
  } = useTaskBoardContext();

  // Set default category: use stored one if available, otherwise first one
  useEffect(() => {
    if (categories.length > 0 && categoryId === null) {
      // Check if stored category exists in available categories
      const storedCategoryId = localStorage.getItem('taskManagement_categoryId');
      if (storedCategoryId) {
        const storedId = Number(storedCategoryId);
        const categoryExists = categories.some(cat => cat.id === storedId);
        if (categoryExists) {
          setCategoryId(storedId);
          return;
        }
      }
      // Default to first category if no stored category or stored category doesn't exist
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId, setCategoryId]);

  // Check if any filters are active
  const hasActiveFilters = 
    (filters?.search && filters.search !== "") ||
    filters?.assignedTo !== undefined ||
    filters?.buildingId !== undefined;

  // Clear saved form values when filters are cleared externally
  useEffect(() => {
    if (!hasActiveFilters && Object.keys(savedFilterFormValues).length > 0) {
      setSavedFilterFormValues({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasActiveFilters]);

  // Get priority badge styling
  const getPriorityBadgeStyle = (priority?: TaskPriority) => {
    switch (priority) {
      case "HIGH":
        return "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/20 dark:text-red-400";
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "LOW":
        return "bg-green-100 text-green-800 border-green-300 dark:bg-green-900/20 dark:text-green-400";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-900/20 dark:text-gray-400";
    }
  };

  const getPriorityLabel = (priority?: TaskPriority) => {
    switch (priority) {
      case "HIGH":
        return "High";
      case "MEDIUM":
        return "Medium";
      case "LOW":
        return "Low";
      default:
        return "Medium";
    }
  };


  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 3,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 150,
        tolerance: 8,
      },
    })
  );

  return (
    <>
      <div className="flex justify-between items-start">
        <header>
          <h1 className="text-2xl font-bold text-foreground">
            Task Management
          </h1>
          <p className="text-muted-foreground text-sm">
            Organize and track tasks across statuses with drag-and-drop,
            filters, comments, and attachments.
          </p>
        </header>

        {/* Add Task Button */}
        <Button onClick={() => setOpenCreateTask(true)}>Add Task</Button>
      </div>

      <TaskFormDialog
        mode="create"
        open={openCreateTask}
        onClose={() => setOpenCreateTask(false)}
      />

      <TaskFormDialog
        mode="edit"
        task={editTask}
        open={!!editTask}
        onClose={closeEditTask}
      />

      <div className="space-y-4 h-fit">
        {/* Category and Filter Section */}
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-4">
              {/* Category Selection */}
              <div className="flex items-center gap-3 flex-1">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <FolderKanban className="h-4 w-4 text-primary" />
                  <span>Category</span>
                </div>
                <Select
                  value={categoryId ? String(categoryId) : ""}
                  onValueChange={(value) => setCategoryId(Number(value))}
                >
                  <SelectTrigger className="w-[280px] h-9 border-slate-200">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={String(category.id)}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Right Side: Rows per page and Filter Button */}
              <div className="flex items-center gap-3">
                {/* Rows per page */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground whitespace-nowrap">
                    Rows per page:
                  </span>
                  <Select
                    value={String(limit)}
                    onValueChange={(value) => {
                      setLimit(Number(value));
                    }}
                  >
                    <SelectTrigger className="h-9 w-[90px] border-slate-200 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PageSizeOptions.map((opt) => (
                        <SelectItem
                          key={opt.value}
                          value={String(opt.value)}
                          className="text-sm"
                        >
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Filter Button */}
                <Dialog open={filterDialogOpen} onOpenChange={setFilterDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      className={`h-9 border-slate-200 ${
                        hasActiveFilters
                          ? "bg-primary/5 border-primary/20 text-primary"
                          : ""
                      }`}
                    >
                      <Filter className="h-4 w-4 mr-2" />
                      Filters
                      {hasActiveFilters && (
                        <span className="ml-2 h-2 w-2 rounded-full bg-primary"></span>
                      )}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <Filter className="h-5 w-5 text-primary" />
                        Task Filters
                      </DialogTitle>
                    </DialogHeader>
                    <TaskBoardFilter 
                      onClose={() => setFilterDialogOpen(false)}
                      savedFormValues={savedFilterFormValues}
                      onSaveFormValues={setSavedFilterFormValues}
                    />
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Task Board */}
        <div className="flex gap-8 overflow-x-auto overflow-y-hidden">
          <DndContext
            sensors={sensors}
            onDragStart={({ active }) => {
              setActiveId(Number(active.id));
            }}
            onDragEnd={({ active, over }) => {
              setActiveId(null);
              if (!over) return;

              const taskId = Number(active.id);
              const targetStatusId = Number(over.id);

              // Find the task itself to get its current taskStatusId
              // This is more reliable than finding the column, especially after optimistic updates
              let currentTask: TaskResponseData | undefined;
              for (const col of columns) {
                const foundTask = col.tasks?.find((t: TaskResponseData) => t.id === taskId);
                if (foundTask) {
                  currentTask = foundTask;
                  break;
                }
              }

              // If task not found or status didn't actually change, skip API call
              if (!currentTask || !currentTask.taskStatusId || currentTask.taskStatusId === targetStatusId) {
                return;
              }

              handleDragEndApi(taskId, targetStatusId);
            }}
            onDragCancel={() => {
              setActiveId(null);
            }}
          >
            {columns.map((column) => (
              <Column 
                key={column.id} 
                col={column} 
                tasks={column.tasks} 
              />
            ))}
            <DragOverlay 
              style={{ 
                zIndex: 9999,
                cursor: "grabbing",
              }}
              dropAnimation={{
                duration: 200,
                easing: "ease-out",
              }}
            >
              {activeId ? (
                <div className="opacity-90 scale-105 transition-transform">
                  {(() => {
                    const activeTask = columns
                      .flatMap((col) => col.tasks)
                      .find((t) => t.id === activeId);
                    if (!activeTask) return null;
                    return (
                      <div className="min-w-[300px] max-w-[400px] rounded-xl border-2 border-primary bg-gradient-card shadow-2xl">
                        <div className="px-4 py-2 relative">
                          <div className="flex justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <GripVertical className="text-muted-foreground" size={16} />
                            </div>
                          </div>
                          <h3 className="text-[16px] font-semibold mb-1">
                            {activeTask.id}. {activeTask.title}
                          </h3>
                          <div className="absolute top-1/2 right-4 flex items-center gap-2">
                            {activeTask.priority && (
                              <Badge
                                variant="outline"
                                className={`text-xs py-0.5 px-2 border ${getPriorityBadgeStyle(activeTask.priority)}`}
                              >
                                {getPriorityLabel(activeTask.priority)}
                              </Badge>
                            )}
                            {activeTask.buildingName && (
                              <span className="text-xs px-2 py-0.5 rounded border bg-muted">
                                {activeTask.buildingName}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-col text-gray-600 mt-1 text-xs">
                            <span>
                              <strong className="text-sm">To:</strong>{" "}
                              {`${activeTask.assignedFirstName} ${activeTask.assignedLastName}` || "—"}
                            </span>
                            <span>
                              <strong className="text-sm">By:</strong>{" "}
                              {`${activeTask.creatorFirstName} ${activeTask.creatorLastName}` || "—"}
                            </span>
                          </div>
                        </div>
                        <div className="px-4 pb-4">
                          <p className="text-sm line-clamp-3 text-muted-foreground">
                            {activeTask.description}
                          </p>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      </div>
    </>
  );
};

export default TaskManagement;
