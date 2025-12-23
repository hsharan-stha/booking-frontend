import { useGetAllTaskStatus } from "@/components/ApiCall/Api";
import { useQueries } from "@tanstack/react-query";
import { apiService } from "@/api";
import { API_ENDPOINTS } from "@/components/constants/ApiEndpoints/apiEndpoints";
import { TaskResponseData, TaskResponse } from "@/core/private/TaskManagement/types";
import { ApiListResponse } from "@/components/ApiCall/Api";

interface StatusTasksMap {
  [statusId: number]: {
    tasks: TaskResponseData[];
    page: number;
    hasMore: boolean;
    total: number;
  };
}

export const useTaskBoard = (
  statusPages?: { [statusId: number]: number },
  limit?: number,
  filters?: {
    search?: string;
    assignedTo?: number;
    buildingId?: number;
  },
  accumulatedTasksPerStatus?: StatusTasksMap,
  categoryId?: number | null,
  pendingMoves?: Map<number, { fromStatusId: number; toStatusId: number }>
) => {
  const {
    data: statusesRes,
    isLoading: statusLoading,
    refetch: refetchStatuses,
  } = useGetAllTaskStatus();

  // Filter task statuses by category
  const allTaskStatuses = statusesRes?.data || [];
  const taskStatuses = categoryId !== null && categoryId !== undefined
    ? allTaskStatuses.filter((status) => status.categoryId === categoryId)
    : allTaskStatuses;

  // Build query params helper
  const buildQueryParams = (page?: number, limit?: number, search?: string, assignedTo?: number, buildingId?: number) => {
    const queryParams: Record<string, any> = {};
    if (page !== undefined) queryParams.page = page;
    if (limit !== undefined) queryParams.limit = limit;
    if (search !== undefined && search !== "") queryParams.search = search;
    if (assignedTo !== undefined) queryParams.assignedTo = assignedTo;
    if (buildingId !== undefined) queryParams.buildingId = buildingId;
    return queryParams;
  };

  // Use useQueries to fetch tasks for each status
  const statusQueries = useQueries({
    queries: taskStatuses.map((status) => {
      const page = statusPages?.[status.id] || 1;
      const queryParams = buildQueryParams(
        page,
        limit,
        filters?.search,
        filters?.assignedTo,
        filters?.buildingId
      );

      return {
        queryKey: [
          API_ENDPOINTS.TASK_MANAGEMENT.TASK.GET_TASK_BY_STATUS(status.id),
          JSON.stringify(queryParams),
        ],
        queryFn: async () => {
          const response = await apiService.get<ApiListResponse<TaskResponse>>(
            API_ENDPOINTS.TASK_MANAGEMENT.TASK.GET_TASK_BY_STATUS(status.id),
            { params: queryParams }
          );
          return response.data;
        },
        enabled: !!status.id,
        retry: 0,
        staleTime: Infinity,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
      };
    }),
  });

  // Combine loading states
  const tasksLoading = statusQueries.some((query) => query.isLoading);

  // Build columns with tasks per status
  const columns = statusQueries.map((query, index) => {
    const status = taskStatuses[index];
    if (!status) return null;

    const statusId = status.id;
    const accumulated = accumulatedTasksPerStatus?.[statusId];
    const newTasks = query.data?.data?.data || [];
    const total = query.data?.data?.total || 0;
    const currentPage = statusPages?.[statusId] || 1;

    // Use accumulated tasks if available (includes optimistic updates), otherwise use new tasks
    let tasks: TaskResponseData[] = [];
    
    // If it's page 1 and we have accumulated data with same page, use fresh API data directly (refetch scenario)
    // This ensures we get the correct sorting and data from server after changes
    if (currentPage === 1 && accumulated && accumulated.page === 1 && accumulated.tasks.length > 0) {
      // Use fresh API data directly to preserve sorting and reflect server state after refetch
      tasks = newTasks.filter((t) => {
        const pendingMove = pendingMoves?.get(t.id);
        // If task has a pending move away from this status, exclude it
        if (pendingMove && pendingMove.fromStatusId === statusId) {
          return false;
        }
        return t.taskStatusId === statusId;
      });
    } else if (accumulated && accumulated.tasks.length > 0 && currentPage > 1) {
      // Page > 1: Append new tasks to accumulated ones (pagination scenario)
      const filteredAccumulated = accumulated.tasks.filter((t) => t.taskStatusId === statusId);
      const existingIds = new Set(filteredAccumulated.map((t) => t.id));
      const uniqueNewTasks = newTasks.filter(
        (t) => t.taskStatusId === statusId && !existingIds.has(t.id)
      );
      tasks = [...filteredAccumulated, ...uniqueNewTasks];
    } else if (accumulated && accumulated.tasks.length > 0) {
      // Has accumulated tasks but page 1 and different from accumulated page - use fresh API data
      tasks = newTasks.filter((t) => {
        const pendingMove = pendingMoves?.get(t.id);
        if (pendingMove && pendingMove.fromStatusId === statusId) {
          return false;
        }
        return t.taskStatusId === statusId;
      });
    } else {
      // No accumulated tasks - use fresh API data
      tasks = newTasks.filter((t) => {
        const pendingMove = pendingMoves?.get(t.id);
        // If task has a pending move away from this status, exclude it
        if (pendingMove && pendingMove.fromStatusId === statusId) {
          return false;
        }
        return t.taskStatusId === statusId;
      });
    }
    
    // Final deduplication: ensure no task appears twice
    const seenIds = new Set<number>();
    tasks = tasks.filter((task) => {
      if (seenIds.has(task.id)) {
        return false;
      }
      seenIds.add(task.id);
      return true;
    });

    // Use accumulated total if available, otherwise use API total
    const finalTotal = accumulated?.total !== undefined ? accumulated.total : total;
    const hasMore = tasks.length < finalTotal;

    return {
      id: statusId,
      name: status.name || "",
      order: status.sortingNumber ?? 0, // Use sortingNumber from TaskStatus, defaulting to 0 if not set
      tasks,
      total,
      hasMore,
      isLoading: query.isLoading,
      refetch: query.refetch,
    };
  }).filter((col) => col !== null).sort((a, b) => {
    // Sort columns by order, then by id if order is the same
    if (a.order !== b.order) {
      return (a.order ?? 0) - (b.order ?? 0);
    }
    return a.id - b.id;
  }) as Array<{
    id: number;
    name: string;
    order: number;
    tasks: TaskResponseData[];
    total: number;
    hasMore: boolean;
    isLoading: boolean;
    refetch: () => Promise<any>;
  }>;

  // Create a refetch function that refetches all status queries
  const refetchTasks = async () => {
    const results = await Promise.all(
      statusQueries.map((query) => query.refetch())
    );
    return results;
  };

  return {
    columns,
    taskStatuses,
    statusLoading,
    refetchStatuses,
    tasksLoading,
    refetchTasks,
    statusQueries: statusQueries.map((query, index) => ({
      statusId: taskStatuses[index]?.id,
      data: query.data,
      isLoading: query.isLoading,
    })),
  };
};
