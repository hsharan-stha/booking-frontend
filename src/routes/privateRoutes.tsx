import ErrorPage from "@/helper/errorPage";
import { lazy } from "react";
import { Navigate, RouteObject } from "react-router-dom";
import { DynamicRedirect } from "./dynamicRedirect";
import { ActiveRolesProvider } from "@/core/private/UserManagement/EmployeeManagement/ActiveRolesContext";
import TaskBoardProvider from "@/components/ContextApi/TaskBoardContext";

const PrivateLayout = lazy(() => import("../components/layout/MainLayout"));
const Dashboard = lazy(() => import("../core/private/Dashboard/Dashboard"));
const StaffManagement = lazy(
  () =>
    import(
      "../core/private/UserManagement/EmployeeManagement/EmployeeManagement"
    )
);
const RoleManagement = lazy(
  () => import("../core/private/UserManagement/RoleManagement/RoleManagement")
);
const PermissionTable = lazy(
  () =>
    import(
      "../core/private/UserManagement/RoleManagement/PermissionTable/PermissionTable"
    )
);
const BuildingManagement = lazy(
  () =>
    import(
      "../core/private/UserManagement/BuildingManagement/BuildingManagement"
    )
);
const TaskStatusManagement = lazy(
  () =>
    import(
      "../core/private/UserManagement/TaskStatusManagement/TaskStatusManagement"
    )
);
const CategoryManagement = lazy(
  () =>
    import(
      "../core/private/UserManagement/CategoryManagement/CategoryManagement"
    )
);
const BoardManagement = lazy(
  () => import("../core/private/TaskManagement/TaskManagement")
);
const BookingManagement = lazy(
  () => import("../core/private/BookingManagement/BookingManagement")
);
const CustomerBooking = lazy(
  () => import("../core/private/CustomerBooking/CustomerBooking")
);
const ServiceTypeManagement = lazy(
  () => import("../core/private/AdminManagement/ServiceTypeManagement/ServiceTypeManagement")
);
const ServiceSlotManagement = lazy(
  () => import("../core/private/AdminManagement/ServiceSlotManagement/ServiceSlotManagement")
);
const InventoryManagement = lazy(
  () => import("../core/private/AdminManagement/InventoryManagement/InventoryManagement")
);

export const privateRoutes: RouteObject[] = [
  {
    path: "/",
    element: <PrivateLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        // path: "/",
        // caseSensitive: true,
        element: <DynamicRedirect />,
      },
      {
        path: "/home",
        element: <Dashboard />,
      },
      {
        path: "/task-management",
        element: (
          <TaskBoardProvider>
            <BoardManagement />
          </TaskBoardProvider>
        ),
      },
      {
        path: "staff-management",
        element: (
          <ActiveRolesProvider>
            <StaffManagement />
          </ActiveRolesProvider>
        ),
      },
      {
        path: "role-management",
        element: (
          <ActiveRolesProvider>
            <RoleManagement />
          </ActiveRolesProvider>
        ),
      },
      {
        path: "permission/:id",
        element: <PermissionTable />,
      },
      {
        path: "building-management",
        element: (
          <ActiveRolesProvider>
          <BuildingManagement />
          </ActiveRolesProvider>
        ),
      },
      {
        path: "task-status-management",
        element: (
          <ActiveRolesProvider>
          <TaskStatusManagement />
          </ActiveRolesProvider>
        ),
      },
      {
        path: "category-management",
        element: (
          <ActiveRolesProvider>
          <CategoryManagement />
          </ActiveRolesProvider>
        ),
      },

      {
        path: "booking-management",
        element: (
          <ActiveRolesProvider>
          <BookingManagement />
          </ActiveRolesProvider>
        ),
      },
      {
        path: "customer-booking",
        element: <CustomerBooking />,
      },
      {
        path: "service-type-management",
        element: (
          <ActiveRolesProvider>
            <ServiceTypeManagement />
          </ActiveRolesProvider>
        ),
      },
      {
        path: "service-slot-management",
        element: (
          <ActiveRolesProvider>
            <ServiceSlotManagement />
          </ActiveRolesProvider>
        ),
      },
      {
        path: "inventory-management",
        element: (
          <ActiveRolesProvider>
            <InventoryManagement />
          </ActiveRolesProvider>
        ),
      },
    ],
  },
  {
    path: "/unauthorized",
    element: <ErrorPage />,
  },
  {
    path: "*",
    element: <Navigate to="/unauthorized" replace />,
  },
];
