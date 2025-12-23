import { API_ENDPOINTS } from "./../constants/ApiEndpoints/apiEndpoints";
import { Employee } from "@/core/private/UserManagement/EmployeeManagement/types";
import { QUERY_KEYS } from "../constants/QueryKeys/queryKeys";
import { UserData } from "../ContextApi/AuthContext";
import { useApiGet } from "./ApiGet";
import { useApiMutation } from "./ApiMutation";
import { BuildingResponse } from "@/core/private/UserManagement/BuildingManagement/types";
import { RoleResponse } from "@/core/private/UserManagement/RoleManagement/types";
import { TaskResponse, TaskStatus } from "@/core/private/TaskManagement/types";
import { CategoryResponse } from "@/core/private/UserManagement/CategoryManagement/types";
import {
  Booking,
  BookingRequest,
  BookingResponse,
  Customer,
  InventoryItem,
  RescheduleRequest,
  ServiceItem,
  ServiceSlot,
  ServiceSlotResponse,
  ServiceTypeModel,
  StaffMember,
  WorkingHours,
} from "@/core/private/BookingManagement/types";

export type ApiListResponse<T> = {
  statusCode: number;
  message: string;
  data: T;
};

export type ApiListResponseArray<T> = {
  statusCode: number;
  message: string;
  data: T[];
};

export const useLogin = () => {
  return useApiMutation("post", API_ENDPOINTS.AUTH.LOGIN);
};

export const useGetInit = () => {
  return useApiGet<ApiListResponse<UserData>>(API_ENDPOINTS.AUTH.INIT, {
    retry: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};

export const useLogout = () => {
  return useApiMutation("post", API_ENDPOINTS.AUTH.LOGOUT);
};

export const useAddStaff = () =>
  useApiMutation("post", API_ENDPOINTS.STAFF_MANAGEMENT.ADD_USER);

export const useGetStaff = () =>
  useApiGet<ApiListResponseArray<Employee>>(QUERY_KEYS.USERS, {
    // staleTime: 1000 * 60,
    // refetchOnMount: true,
    // refetchOnWindowFocus: true,
    retry: 0,
  });

export const useUpdateStaff = (userId: number | undefined) =>
  useApiMutation("put", API_ENDPOINTS.STAFF_MANAGEMENT.UPDATE_USER(userId));

// BUILDING APIS
export const useAddBuilding = () =>
  useApiMutation("post", API_ENDPOINTS.BRANCH.ADD_BRANCH);

export const useGetAllBuilding = () =>
  useApiGet<ApiListResponseArray<BuildingResponse>>(
    QUERY_KEYS.GET_ALL_BUILDING,
    {
      // staleTime: 1000 * 60,
      // refetchOnMount: true,
      // refetchOnWindowFocus: true,
      retry: 0,
    }
  );

export const useGetBuildingByUser = (
  enabled: boolean,
  userId: number | undefined
) =>
  useApiGet<ApiListResponseArray<BuildingResponse>>(
    QUERY_KEYS.GET_ALL_BUILDING,
    {
      enabled: enabled,
      retry: 0,
      queryParams: {
        userId: userId,
      },
    }
  );

export const useUpdateBuilding = (branchId: number | undefined) =>
  useApiMutation("put", API_ENDPOINTS.BRANCH.UPDATE_BRANCH(branchId));

export const useDeleteBuilding = () =>
  useApiMutation("delete", API_ENDPOINTS.BRANCH.DELETE_BRANCH);

// ROLE APIS
export const useAddRole = () =>
  useApiMutation("post", API_ENDPOINTS.ROLES_MANAGEMENT.ADD_ROLE);

export const useGetAllRole = () =>
  useApiGet<ApiListResponseArray<RoleResponse>>(QUERY_KEYS.GET_ROLES, {
    // staleTime: 1000 * 60,
    // refetchOnMount: true,
    // refetchOnWindowFocus: true,
    retry: 0,
  });

export const useUpdateRole = (roleId: number | undefined) =>
  useApiMutation("put", API_ENDPOINTS.ROLES_MANAGEMENT.UPDATE_ROLES(roleId));

// TASK STATUS API
export const useAddTaskStatus = () =>
  useApiMutation("post", API_ENDPOINTS.TASK_MANAGEMENT.TASKS_STATUS.ADD_STATUS);

export const useUpdateTaskStatus = (statusId: number | undefined) =>
  useApiMutation(
    "put",
    API_ENDPOINTS.TASK_MANAGEMENT.TASKS_STATUS.UPDATE_STATUS(statusId)
  );

export const useGetAllTaskStatus = () =>
  useApiGet<ApiListResponseArray<TaskStatus>>(
    API_ENDPOINTS.TASK_MANAGEMENT.TASKS_STATUS.GET_STATUS,
    {
      // staleTime: 1000 * 60,
      // refetchOnMount: true,
      // refetchOnWindowFocus: true,
      retry: 0,
    }
  );

export const useDeleteTaskStatus = () =>
  useApiMutation(
    "delete",
    API_ENDPOINTS.TASK_MANAGEMENT.TASKS_STATUS.DELETE_STATUS
  );

// TASK API
export const useAddTask = () =>
  useApiMutation("post", API_ENDPOINTS.TASK_MANAGEMENT.TASK.ADD_TASK);

export const useUpdateTask = () =>
  useApiMutation<
    { taskStatusId: number | null }, // request body
    any, // response
    { id: number } // path variables
  >("put", (pathVars) => {
    if (!pathVars?.id) throw new Error("Task id is required");
    return `api/task/${pathVars.id}`;
  });

export const useGetAllTask = (
  page?: number,
  limit?: number,
  search?: string,
  assignedTo?: number,
  buildingId?: number
) =>
  useApiGet<ApiListResponse<TaskResponse>>(
    API_ENDPOINTS.TASK_MANAGEMENT.TASK.GET_TASK,
    {
      // staleTime: 1000 * 60,
      // refetchOnMount: true,
      // refetchOnWindowFocus: true,
      retry: 0,
      queryParams: {
        page: page,
        limit: limit,
        search: search,
        assignedTo: assignedTo,
        buildingId: buildingId,
      },
    }
  );

export const useGetTaskByStatusId = (
  statusId: number | undefined,
  page?: number,
  limit?: number,
  search?: string,
  assignedTo?: number,
  buildingId?: number,
  enabled?: boolean
) => {
  // Build query params, only including defined values
  const queryParams: Record<string, any> = {};
  
  if (page !== undefined) queryParams.page = page;
  if (limit !== undefined) queryParams.limit = limit;
  if (search !== undefined && search !== "") queryParams.search = search;
  if (assignedTo !== undefined) queryParams.assignedTo = assignedTo;
  if (buildingId !== undefined) queryParams.buildingId = buildingId;

  return useApiGet<ApiListResponse<TaskResponse>>(
    API_ENDPOINTS.TASK_MANAGEMENT.TASK.GET_TASK_BY_STATUS(statusId),
    {
      enabled: enabled !== false && !!statusId,
      retry: 0,
      queryParams,
    }
  );
};

export const useDeleteTask = () =>
  useApiMutation("delete", API_ENDPOINTS.TASK_MANAGEMENT.TASK.DELETE_TASK);

export const useUpdateTaskDetails = (taskId: number | undefined) =>
  useApiMutation(
    "put",
    API_ENDPOINTS.TASK_MANAGEMENT.TASK.UPDATE_TASK_DETAILS(taskId)
  );

export const useAddComment = () =>
  useApiMutation("post", API_ENDPOINTS.TASK_MANAGEMENT.COMMENT.ADD_COMMENT);

export const useEditComment = (commentId: number | undefined) =>
  useApiMutation(
    "put",
    API_ENDPOINTS.TASK_MANAGEMENT.COMMENT.EDIT_COMMENT(commentId)
  );

export const useDownloadAttachment = (
  taskId: number | undefined,
  fileName: string,
  enabled: boolean
) =>
  useApiGet<Blob>(
    API_ENDPOINTS.TASK_MANAGEMENT.ATTACHMENT.DOWNLOAD(taskId, fileName),
    {
      enabled: enabled,
      responseType: "blob",
      retry: 0,
    }
  );

// ATTACHMENTS
export const useDeleteAtachment = () =>
  useApiMutation("delete", API_ENDPOINTS.TASK_MANAGEMENT.ATTACHMENT.DELETE);

// BOOKING APIS
type BookingApiResponse = {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  status: "CONFIRMED" | "PENDING" | "CANCELLED";
  buildingId?: number;
  building?: { id: number; name: string };
};

export const useGetAllBooking = () =>
  useApiGet<ApiListResponseArray<BookingApiResponse>>(
    API_ENDPOINTS.BOOKING.GET_ALL,
    {
      retry: 0,
    }
  );

export const useAddBooking = () =>
  useApiMutation("post", API_ENDPOINTS.BOOKING.ADD);

export const useUpdateBooking = (bookingId: number | undefined) =>
  useApiMutation("put", API_ENDPOINTS.BOOKING.UPDATE(bookingId));

export const useDeleteBooking = () =>
  useApiMutation("delete", API_ENDPOINTS.BOOKING.DELETE);

// CATEGORY APIS
export const useGetAllCategory = () =>
  useApiGet<ApiListResponseArray<CategoryResponse>>(
    API_ENDPOINTS.CATEGORY.GET_ALL,
    {
      retry: 0,
    }
  );

export const useAddCategory = () =>
  useApiMutation("post", API_ENDPOINTS.CATEGORY.ADD);

export const useUpdateCategory = (categoryId: number | undefined) =>
  useApiMutation("put", API_ENDPOINTS.CATEGORY.UPDATE(categoryId));

export const useDeleteCategory = () =>
  useApiMutation("delete", API_ENDPOINTS.CATEGORY.DELETE);

// ========== CUSTOMER APIS ==========
export const useRegisterCustomer = () =>
  useApiMutation("post", API_ENDPOINTS.CUSTOMER.REGISTER);

export const useGetCustomerProfile = () =>
  useApiGet<ApiListResponse<Customer>>(API_ENDPOINTS.CUSTOMER.GET_PROFILE, {
    retry: 0,
  });

export const useUpdateCustomerProfile = () =>
  useApiMutation("put", API_ENDPOINTS.CUSTOMER.UPDATE_PROFILE);

// ========== SERVICE TYPE APIS ==========
export const useGetAllServiceTypes = () =>
  useApiGet<ApiListResponseArray<ServiceTypeModel>>(
    API_ENDPOINTS.SERVICE_TYPE.GET_ALL,
    {
      retry: 0,
    }
  );

export const useAddServiceType = () =>
  useApiMutation("post", API_ENDPOINTS.SERVICE_TYPE.ADD);

export const useUpdateServiceType = (id: number | undefined) =>
  useApiMutation("put", API_ENDPOINTS.SERVICE_TYPE.UPDATE(id ?? 0));

export const useDeleteServiceType = (id: number | undefined) =>
  useApiMutation("delete", API_ENDPOINTS.SERVICE_TYPE.DELETE(id ?? 0));

// ========== SERVICE SLOT APIS ==========
export const useGetAllServiceSlots = () =>
  useApiGet<ApiListResponseArray<ServiceSlotResponse>>(
    API_ENDPOINTS.SERVICE_SLOT.GET_ALL,
    {
      retry: 0,
    }
  );

export const useGetAvailableServiceSlots = (
  date: string,
  buildingId: number,
  enabled: boolean = true
) =>
  useApiGet<ApiListResponseArray<ServiceSlotResponse>>(
    API_ENDPOINTS.SERVICE_SLOT.GET_AVAILABLE(date, buildingId),
    {
      enabled: enabled && !!date && !!buildingId,
      retry: 0,
    }
  );

export const useAddServiceSlot = () =>
  useApiMutation("post", API_ENDPOINTS.SERVICE_SLOT.ADD);

export const useUpdateServiceSlot = (id: number | undefined) =>
  useApiMutation("put", API_ENDPOINTS.SERVICE_SLOT.UPDATE(id ?? 0));

export const useDeleteServiceSlot = (id: number | undefined) =>
  useApiMutation("delete", API_ENDPOINTS.SERVICE_SLOT.DELETE(id ?? 0));

// ========== ENHANCED BOOKING APIS ==========
export const useGetAvailableBookingSlots = (
  date: string,
  buildingId: number,
  enabled: boolean = true
) =>
  useApiGet<ApiListResponseArray<ServiceSlotResponse>>(
    API_ENDPOINTS.BOOKING.GET_AVAILABLE_SLOTS(date, buildingId),
    {
      enabled: enabled && !!date && !!buildingId,
      retry: 0,
    }
  );

export const useCreateBooking = () =>
  useApiMutation<BookingRequest>("post", API_ENDPOINTS.BOOKING.ADD);

export const useCancelBooking = (bookingId: number | undefined) =>
  useApiMutation("put", API_ENDPOINTS.BOOKING.CANCEL(bookingId ?? 0));

export const useRescheduleBooking = (bookingId: number | undefined) =>
  useApiMutation<RescheduleRequest>(
    "put",
    API_ENDPOINTS.BOOKING.RESCHEDULE(bookingId ?? 0)
  );

export const useGetCustomerBookings = (customerId: number | undefined) =>
  useApiGet<ApiListResponseArray<BookingResponse>>(
    API_ENDPOINTS.BOOKING.GET_CUSTOMER_BOOKINGS(customerId ?? 0),
    {
      enabled: !!customerId,
      retry: 0,
    }
  );

export const useCompleteBooking = (bookingId: number | undefined) =>
  useApiMutation("put", API_ENDPOINTS.BOOKING.COMPLETE(bookingId ?? 0));

// ========== STAFF APIS (Enhanced) ==========
export const useGetAllStaffMembers = () =>
  useApiGet<ApiListResponseArray<StaffMember>>(API_ENDPOINTS.STAFF.GET_ALL, {
    retry: 0,
  });

export const useAddStaffMember = () =>
  useApiMutation("post", API_ENDPOINTS.STAFF.ADD);

export const useUpdateStaffMember = (id: number | undefined) =>
  useApiMutation("put", API_ENDPOINTS.STAFF.UPDATE(id ?? 0));

export const useDeleteStaffMember = (id: number | undefined) =>
  useApiMutation("delete", API_ENDPOINTS.STAFF.DELETE(id ?? 0));

export const useGetAvailableStaff = (slotId: number | undefined) =>
  useApiGet<ApiListResponseArray<StaffMember>>(
    API_ENDPOINTS.STAFF.GET_AVAILABLE(slotId ?? 0),
    {
      enabled: !!slotId,
      retry: 0,
    }
  );

export const useAssignStaffToSlot = () =>
  useApiMutation("post", API_ENDPOINTS.STAFF.ASSIGN_TO_SLOT);

export const useGetStaffWorkingHours = (staffId: number | undefined) =>
  useApiGet<ApiListResponseArray<WorkingHours>>(
    API_ENDPOINTS.STAFF.GET_WORKING_HOURS(staffId ?? 0),
    {
      enabled: !!staffId,
      retry: 0,
    }
  );

export const useUpdateStaffWorkingHours = (staffId: number | undefined) =>
  useApiMutation<WorkingHours[]>(
    "put",
    API_ENDPOINTS.STAFF.UPDATE_WORKING_HOURS(staffId ?? 0)
  );

// ========== INVENTORY APIS ==========
export const useGetAllInventory = () =>
  useApiGet<ApiListResponseArray<InventoryItem>>(
    API_ENDPOINTS.INVENTORY.GET_ALL,
    {
      retry: 0,
    }
  );

export const useAddInventoryItem = () =>
  useApiMutation("post", API_ENDPOINTS.INVENTORY.ADD);

export const useUpdateInventoryItem = (id: number | undefined) =>
  useApiMutation("put", API_ENDPOINTS.INVENTORY.UPDATE(id ?? 0));

export const useDeleteInventoryItem = (id: number | undefined) =>
  useApiMutation("delete", API_ENDPOINTS.INVENTORY.DELETE(id ?? 0));

export const useGetLowStockInventory = () =>
  useApiGet<ApiListResponseArray<InventoryItem>>(
    API_ENDPOINTS.INVENTORY.GET_LOW_STOCK,
    {
      retry: 0,
    }
  );

export const useCheckInventoryAvailability = () =>
  useApiMutation("post", API_ENDPOINTS.INVENTORY.CHECK_AVAILABILITY);

// ========== SERVICE ITEM APIS ==========
export const useGetAllServiceItems = () =>
  useApiGet<ApiListResponseArray<ServiceItem>>(
    API_ENDPOINTS.SERVICE_ITEM.GET_ALL,
    {
      retry: 0,
    }
  );

export const useAddServiceItem = () =>
  useApiMutation("post", API_ENDPOINTS.SERVICE_ITEM.ADD);

export const useUpdateServiceItem = (id: number | undefined) =>
  useApiMutation("put", API_ENDPOINTS.SERVICE_ITEM.UPDATE(id ?? 0));

export const useDeleteServiceItem = (id: number | undefined) =>
  useApiMutation("delete", API_ENDPOINTS.SERVICE_ITEM.DELETE(id ?? 0));

// ========== REPORTS APIS ==========
export const useGetDailyServicesReport = (date: string, enabled: boolean = true) =>
  useApiGet<any>(
    API_ENDPOINTS.REPORTS.DAILY_SERVICES(date),
    {
      enabled: enabled && !!date,
      retry: 0,
    }
  );

export const useGetWeeklyServicesReport = (
  startDate: string,
  endDate: string,
  enabled: boolean = true
) =>
  useApiGet<any>(
    API_ENDPOINTS.REPORTS.WEEKLY_SERVICES(startDate, endDate),
    {
      enabled: enabled && !!startDate && !!endDate,
      retry: 0,
    }
  );

export const useGetRevenueReport = (
  startDate: string,
  endDate: string,
  enabled: boolean = true
) =>
  useApiGet<any>(
    API_ENDPOINTS.REPORTS.REVENUE(startDate, endDate),
    {
      enabled: enabled && !!startDate && !!endDate,
      retry: 0,
    }
  );

export const useGetInventoryUsageReport = (
  startDate: string,
  endDate: string,
  enabled: boolean = true
) =>
  useApiGet<any>(
    API_ENDPOINTS.REPORTS.INVENTORY_USAGE(startDate, endDate),
    {
      enabled: enabled && !!startDate && !!endDate,
      retry: 0,
    }
  );