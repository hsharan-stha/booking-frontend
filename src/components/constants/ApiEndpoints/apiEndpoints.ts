export const API_ENDPOINTS = {
  AUTH: {
    INIT: "api/auth/init",
    LOGIN: "api/auth/login",
    REFRESH: "api/auth/refresh",
    // SIGNUP: "api/auth/signup",
    // FORGOT_PASSWORD: "api/auth/forgot-password",
    // POST_OTP: "api/auth/verify-otp-forget-password",
    // RESEND_OTP: "api/auth/resend-otp",
    // RESET_PASSWORD: "api/auth/reset-password",
    LOGOUT: "api/auth/logout",
  },
  DASHBOARD: {
    GET_HEADER: (branchId: number | null) => `api/dashboard/header/${branchId}`,
  },
  STAFF_MANAGEMENT: {
    GET_USERS: "api/auth/get-user",
    ADD_USER: "api/auth/add-user",
    UPDATE_USER: (id: number | undefined) => `api/auth/update-user/${id}`,
  },
  ROLES_MANAGEMENT: {
    ACTIVE_ROLES: "api/auth/get-active-roles",
    ADD_ROLE: "api/role",
    GET_ROLES: "api/role",
    UPDATE_ROLES: (roleId: number | undefined) => `api/role/${roleId}`,
  },
  BRANCH: {
    GET: "api/building/get-all",
    ADD_BRANCH: "api/building/save",
    UPDATE_BRANCH: (branchId: number | undefined) =>
      `api/building/update/${branchId}`,
    DELETE_BRANCH: `api/building/delete`,
    GET_BY_USER: `api/building`,
  },
  TASK_MANAGEMENT: {
    TASK: {
      ADD_TASK: "api/task",
      GET_TASK: "api/task",
      GET_TASK_BY_STATUS: (statusId: number | undefined) => `api/task/task-status/${statusId}`,
      UPDATE_TASK: (taskId: number | undefined) => `api/task/${taskId}`,
      DELETE_TASK: "api/task",
      UPDATE_TASK_DETAILS: (taskId: number | undefined) => `api/task/update/${taskId}`,
    },
    COMMENT: {
      ADD_COMMENT: "api/comment",
      EDIT_COMMENT: (commentId: number | undefined) =>
        `api/comment/${commentId}`,
    },
    ATTACHMENT: {
      DOWNLOAD: (taskId: number | undefined, fileName: string) =>
        `api/attachment/${taskId}/${fileName}`,
      DELETE: `api/attachment/delete`,
    },
    TASKS_STATUS: {
      ADD_STATUS: "api/task-status",
      GET_STATUS: "api/task-status",
      UPDATE_STATUS: (statusId: number | undefined) =>
        `api/task-status/${statusId}`,
      DELETE_STATUS: "api/task-status",
    },
  },
  BOOKING: {
    ADD: "api/booking",
    GET_ALL: "api/booking",
    UPDATE: (bookingId: number | undefined) => `api/booking/${bookingId}`,
    DELETE: "api/booking",
    GET_AVAILABLE_SLOTS: (date: string, buildingId: number) => 
      `api/booking/available-slots?date=${date}&buildingId=${buildingId}`,
    CANCEL: (bookingId: number) => `api/booking/${bookingId}/cancel`,
    RESCHEDULE: (bookingId: number) => `api/booking/${bookingId}/reschedule`,
    GET_CUSTOMER_BOOKINGS: (customerId: number) => `api/booking/customer/${customerId}`,
    COMPLETE: (bookingId: number) => `api/booking/${bookingId}/complete`,
  },
  CUSTOMER: {
    REGISTER: "api/customer/register",
    GET_PROFILE: "api/customer/profile",
    UPDATE_PROFILE: "api/customer/profile",
  },
  SERVICE_TYPE: {
    GET_ALL: "api/service-type",
    ADD: "api/service-type",
    UPDATE: (id: number) => `api/service-type/${id}`,
    DELETE: (id: number) => `api/service-type/${id}`,
  },
  SERVICE_SLOT: {
    GET_ALL: "api/service-slot",
    ADD: "api/service-slot",
    UPDATE: (id: number) => `api/service-slot/${id}`,
    DELETE: (id: number) => `api/service-slot/${id}`,
    GET_AVAILABLE: (date: string, buildingId: number) => 
      `api/service-slot/available?date=${date}&buildingId=${buildingId}`,
  },
  STAFF: {
    GET_ALL: "api/staff",
    ADD: "api/staff",
    UPDATE: (id: number) => `api/staff/${id}`,
    DELETE: (id: number) => `api/staff/${id}`,
    GET_AVAILABLE: (slotId: number) => `api/staff/available/${slotId}`,
    ASSIGN_TO_SLOT: "api/staff/assign",
    GET_WORKING_HOURS: (staffId: number) => `api/staff/${staffId}/working-hours`,
    UPDATE_WORKING_HOURS: (staffId: number) => `api/staff/${staffId}/working-hours`,
  },
  INVENTORY: {
    GET_ALL: "api/inventory",
    ADD: "api/inventory",
    UPDATE: (id: number) => `api/inventory/${id}`,
    DELETE: (id: number) => `api/inventory/${id}`,
    GET_LOW_STOCK: "api/inventory/low-stock",
    CHECK_AVAILABILITY: "api/inventory/check-availability",
  },
  SERVICE_ITEM: {
    GET_ALL: "api/service-item",
    ADD: "api/service-item",
    UPDATE: (id: number) => `api/service-item/${id}`,
    DELETE: (id: number) => `api/service-item/${id}`,
  },
  REPORTS: {
    DAILY_SERVICES: (date: string) => `api/reports/daily-services?date=${date}`,
    WEEKLY_SERVICES: (startDate: string, endDate: string) => 
      `api/reports/weekly-services?startDate=${startDate}&endDate=${endDate}`,
    REVENUE: (startDate: string, endDate: string) => 
      `api/reports/revenue?startDate=${startDate}&endDate=${endDate}`,
    INVENTORY_USAGE: (startDate: string, endDate: string) => 
      `api/reports/inventory-usage?startDate=${startDate}&endDate=${endDate}`,
  },
  CATEGORY: {
    GET_ALL: "api/category",
    ADD: "api/category",
    UPDATE: (categoryId: number | undefined) => `api/category/${categoryId}`,
    DELETE: "api/category",
  },
};
