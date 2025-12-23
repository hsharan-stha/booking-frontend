import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useTaskBoard } from "@/hooks/useTaskBoard";
import { useUpdateTask } from "@/components/ApiCall/Api";
import { TaskResponseData } from "@/core/private/TaskManagement/types";

interface StatusTasksMap {
  [statusId: number]: {
    tasks: TaskResponseData[];
    page: number;
    hasMore: boolean;
    total: number;
  };
}

interface TaskBoardContextType {
  columns: any[];
  taskStatuses: any[];
  refetchTasks: () => Promise<any>;
  refetchStatuses: () => Promise<any>;

  openCreateTask: boolean;
  setOpenCreateTask: (open: boolean) => void;

  editTask: any;
  openEditTask: (task: any) => void;
  closeEditTask: () => void;

  handleDragEndApi: (taskId: number, newStatus: number) => void;

  filters: any;
  setFilters: (val: any) => void;

  categoryId: number | null;
  setCategoryId: (categoryId: number | null) => void;

  limit: number;
  setLimit: (limit: number) => void;
  
  loadMoreTasks: (statusId: number) => void;
  isLoadingMore: (statusId: number) => boolean;
  hasMore: (statusId: number) => boolean;
  resetPagination: () => void;
}

export const TaskBoardContext = createContext<TaskBoardContextType | null>(
  null
);

export default function TaskBoardProvider({
  children,
}: {
  children: ReactNode;
}) {
  // Dialogs
  const [openCreateTask, setOpenCreateTask] = useState(false);
  const [editTask, setEditTask] = useState<any>(null);
  const [filters, setFilters] = useState({
    search: "",
    assignedTo: undefined,
    buildingId: undefined,
  });
  // Load categoryId from localStorage on initialization
  const [categoryId, setCategoryId] = useState<number | null>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('taskManagement_categoryId');
      return stored ? Number(stored) : null;
    }
    return null;
  });
  const [limit, setLimit] = useState<number>(20); // Start with smaller initial limit for scroll pagination
  const [statusPages, setStatusPages] = useState<{ [statusId: number]: number }>({});
  const [accumulatedTasksPerStatus, setAccumulatedTasksPerStatus] = useState<StatusTasksMap>({});
  const [previousFilters, setPreviousFilters] = useState(filters);
  const [pendingMoves, setPendingMoves] = useState<Map<number, { fromStatusId: number; toStatusId: number }>>(new Map());

  const openEditTask = (task: any) => setEditTask(task);
  const closeEditTask = () => setEditTask(null);

  // Check if filters or category changed - if so, reset pagination
  useEffect(() => {
    const filtersChanged = 
      previousFilters.search !== filters.search ||
      previousFilters.assignedTo !== filters.assignedTo ||
      previousFilters.buildingId !== filters.buildingId;
    
    if (filtersChanged) {
      setStatusPages({});
      setAccumulatedTasksPerStatus({});
      setPreviousFilters(filters);
    }
  }, [filters, previousFilters]);

  // Save categoryId to localStorage when it changes
  useEffect(() => {
    if (categoryId !== null) {
      localStorage.setItem('taskManagement_categoryId', categoryId.toString());
    } else {
      localStorage.removeItem('taskManagement_categoryId');
    }
  }, [categoryId]);

  // Reset pagination when category changes
  useEffect(() => {
    setStatusPages({});
    setAccumulatedTasksPerStatus({});
  }, [categoryId]);

  const { columns, taskStatuses, refetchTasks, refetchStatuses, statusQueries } =
    useTaskBoard(statusPages, limit, filters, accumulatedTasksPerStatus, categoryId, pendingMoves);

  // Update accumulatedTasksPerStatus when query data changes - append new data to existing
  useEffect(() => {
    if (!statusQueries || statusQueries.length === 0) return;

    setAccumulatedTasksPerStatus((prev) => {
      const updated: StatusTasksMap = { ...prev };
      let hasChanges = false;
      
      statusQueries.forEach((query) => {
        if (!query.statusId || !query.data?.data) return;
        
        const statusId = query.statusId;
        const responseData = query.data.data;
        const newTasks = responseData.data || [];
        const total = responseData.total || 0;
        const currentPage = statusPages?.[statusId] || 1;
        
        const existing = updated[statusId];
        
        // If page increased, append new tasks to existing ones
        if (existing && existing.page < currentPage) {
          // If API returned empty array, no more data to fetch
          if (newTasks.length === 0) {
            updated[statusId] = {
              ...existing,
              page: currentPage,
              hasMore: false,
              total: total,
            };
            hasChanges = true;
          } else {
            // Append new tasks to existing ones, avoiding duplicates
            const existingIds = new Set(existing.tasks.map((t) => t.id));
            const uniqueNewTasks = newTasks.filter((t) => !existingIds.has(t.id));
            
            // Filter out tasks with pending moves away from this status
            const filteredNewTasks = uniqueNewTasks.filter((t) => {
              const pendingMove = pendingMoves?.get(t.id);
              return !pendingMove || pendingMove.fromStatusId !== statusId;
            });
            
            updated[statusId] = {
              tasks: [...existing.tasks, ...filteredNewTasks], // Append new tasks
              page: currentPage,
              hasMore: filteredNewTasks.length > 0, // Continue if we got new tasks
              total: total,
            };
            hasChanges = true;
          }
        } else if (!existing || existing.page !== currentPage) {
          // First load, page reset, or refetch - replace with fresh API data
          // If API returned empty array, no more data to fetch
          if (newTasks.length === 0) {
            updated[statusId] = {
              tasks: [],
              page: currentPage,
              hasMore: false,
              total: total,
            };
            hasChanges = true;
          } else {
            // Use fresh API data directly to preserve sorting and reflect server state
            // Filter out tasks with pending moves away from this status
            const filteredTasks = newTasks.filter((t) => {
              const pendingMove = pendingMoves?.get(t.id);
              return !pendingMove || pendingMove.fromStatusId !== statusId;
            });
            
            updated[statusId] = {
              tasks: filteredTasks,
              page: currentPage,
              hasMore: filteredTasks.length > 0 && filteredTasks.length < total,
              total: total,
            };
            hasChanges = true;
          }
        } else if (existing && existing.page === currentPage && currentPage === 1) {
          // Same page 1 - this is likely a refetch, replace with fresh API data to reflect changes
          if (newTasks.length === 0) {
            updated[statusId] = {
              tasks: [],
              page: currentPage,
              hasMore: false,
              total: total,
            };
            hasChanges = true;
          } else {
            // Replace with fresh API data to preserve sorting and reflect server state
            const filteredTasks = newTasks.filter((t) => {
              const pendingMove = pendingMoves?.get(t.id);
              return !pendingMove || pendingMove.fromStatusId !== statusId;
            });
            
            updated[statusId] = {
              tasks: filteredTasks,
              page: currentPage,
              hasMore: filteredTasks.length > 0 && filteredTasks.length < total,
              total: total,
            };
            hasChanges = true;
          }
        } else if (existing && existing.total !== total) {
          // Total changed - update it
          updated[statusId] = {
            ...existing,
            total: total,
            hasMore: existing.hasMore && existing.tasks.length < total,
          };
          hasChanges = true;
        }
      });
      
      return hasChanges ? updated : prev;
    });
  }, [statusQueries, statusPages, pendingMoves]);

  const loadMoreTasks = (statusId: number) => {
    const column = columns.find(c => c.id === statusId);
    if (!column || column.isLoading) {
      return;
    }
    
    // Compare API total with displayed items count
    // Only allow loading more if they don't match
    const total = column.total ?? 0;
    const displayedCount = column.tasks?.length ?? 0;
    
    if (total <= displayedCount) {
      return; // All data is loaded, don't increment page
    }

    setStatusPages((prev) => ({
      ...prev,
      [statusId]: (prev[statusId] || 1) + 1,
    }));
  };

  const isLoadingMore = (statusId: number) => {
    return columns.find(c => c.id === statusId)?.isLoading || false;
  };

  const hasMore = (statusId: number) => {
    const column = columns.find(c => c.id === statusId);
    const statusData = accumulatedTasksPerStatus[statusId];
    
    // First check if accumulated data says hasMore is false (empty array returned)
    if (statusData && statusData.hasMore === false) {
      return false;
    }
    
    if (!column) return false;
    
    // Compare API total with displayed items count
    // If they don't match, there's more data to load
    const total = column.total ?? 0;
    const displayedCount = column.tasks?.length ?? 0;
    
    return total > displayedCount;
  };

  const resetPagination = () => {
    setStatusPages({});
    setAccumulatedTasksPerStatus({});
  };

  // Optimistically move task between columns
  const optimisticallyMoveTask = (taskId: number, fromStatusId: number, toStatusId: number) => {
    // Track this pending move
    setPendingMoves((prev) => {
      const newMap = new Map(prev);
      newMap.set(taskId, { fromStatusId, toStatusId });
      return newMap;
    });

    setAccumulatedTasksPerStatus((prev) => {
      // Find the task in any status (in case it's already been moved)
      let task: TaskResponseData | undefined;
      Object.values(prev).forEach((status) => {
        const found = status.tasks.find((t: TaskResponseData) => t.id === taskId);
        if (found) task = found;
      });

      if (!task) return prev;

      // Remove task from ALL statuses first to prevent duplicates
      const cleanedPrev: StatusTasksMap = {};
      Object.keys(prev).forEach((key) => {
        const statusId = Number(key);
        const status = prev[statusId];
        if (status) {
          cleanedPrev[statusId] = {
            ...status,
            tasks: status.tasks.filter((t) => t.id !== taskId),
            total: status.tasks.some((t) => t.id === taskId) 
              ? Math.max(0, status.total - 1) 
              : status.total,
          };
        }
      });
      
      // Now add to target status
      const toStatus = cleanedPrev[toStatusId];
      const updatedTask = { ...task, taskStatusId: toStatusId };
      const updatedToTasks = toStatus 
        ? [...toStatus.tasks, updatedTask]
        : [updatedTask];

      return {
        ...cleanedPrev,
        [toStatusId]: {
          ...(toStatus || { page: 1, hasMore: false, total: 0 }),
          tasks: updatedToTasks,
          total: (toStatus?.total || 0) + 1,
        },
      };
    });
  };

  const updateTaskDrag = useUpdateTask();

  const handleDragEndApi = (taskId: number, newStatus: number) => {
    // Find the task itself to get its current taskStatusId
    // This is more reliable than finding the column, especially after optimistic updates
    let currentTask: TaskResponseData | undefined;
    for (const col of columns) {
      const foundTask = col.tasks?.find((t) => t.id === taskId);
      if (foundTask) {
        currentTask = foundTask;
        break;
      }
    }

    if (!currentTask || !currentTask.taskStatusId) {
      console.warn(`Task ${taskId} not found or has no taskStatusId`);
      return;
    }

    const fromStatusId = currentTask.taskStatusId;

    // If status didn't actually change, skip
    if (fromStatusId === newStatus) {
      return;
    }

    // Optimistically update UI immediately
    optimisticallyMoveTask(taskId, fromStatusId, newStatus);

    // Then make API call
    updateTaskDrag.mutate(
      {
        taskStatusId: newStatus,
        pathVars: { id: taskId },
      },
      {
        onSuccess: () => {
          // Clear pending move since API confirmed it
          setPendingMoves((prev) => {
            const newMap = new Map(prev);
            newMap.delete(taskId);
            return newMap;
          });
          // Refetch to sync with server - this will confirm the optimistic update
          // Don't reset pagination, just refetch to get fresh data
          refetchTasks();
        },
        onError: () => {
          // Clear pending move and revert optimistic update on error
          setPendingMoves((prev) => {
            const newMap = new Map(prev);
            newMap.delete(taskId);
            return newMap;
          });
          optimisticallyMoveTask(taskId, newStatus, fromStatusId);
        },
      }
    );
  };

  return (
    <TaskBoardContext.Provider
      value={{
        columns,
        taskStatuses,
        refetchTasks,
        refetchStatuses,

        openCreateTask,
        setOpenCreateTask,

        editTask,
        openEditTask,
        closeEditTask,

        handleDragEndApi,

        setFilters,
        filters,

        categoryId,
        setCategoryId,

        limit,
        setLimit,

        loadMoreTasks,
        hasMore,
        isLoadingMore,
        resetPagination,
      }}
    >
      {children}
    </TaskBoardContext.Provider>
  );
}

export const useTaskBoardContext = () => {
  const ctx = useContext(TaskBoardContext);
  if (!ctx) throw new Error("useTaskBoardContext must be used inside provider");
  return ctx;
};
