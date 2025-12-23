import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Package, Menu, X, LogOut, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "../ContextApi/AuthContext";
import { useTheme } from "../ContextApi/ThemeContext";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { SidebarNav } from "./SidebarNav";
import { useLogout } from "../ApiCall/Api";

const MainLayout = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  const { mutate: postLogout } = useLogout();

  const handleLogout = () => {
    postLogout(undefined, {
      onSuccess: () => {
        logout();
      },
    });
  };

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-30 w-56 transform bg-card border-r border-border transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:flex lg:flex-col",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex h-14 items-center justify-between px-6 border-b border-border bg-card">
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <Package className="h-4 w-4 text-primary-foreground" />
              </div>
              <h1 className="text-lg font-bold text-foreground">Booking System</h1>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Nav */}
          <nav className="flex-1 overflow-y-auto px-3 py-4">
            <SidebarNav modules={user?.moduleList || []} />
          </nav>

          {/* Footer */}
          <div className="py-3 px-6 border-t border-border">
            {/* <div className="text-center text-muted-foreground"> */}
              <p className="text-xs">{user?.fullName.toUpperCase()}</p>
              <p className="text-xs">{user?.email}</p>
            {/* </div> */}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-col flex-1 h-full w-[calc(100%-224px)]">
        {/* Top bar */}
        <div className="sticky w-inherit top-0 z-20 h-14 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 border-b border-border">
          <div className="flex h-14 items-center px-4 sm:px-6 lg:px-8">
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-4 w-4" />
            </Button>

            <div className="ml-auto flex items-center gap-4">
              <div className="text-sm text-muted-foreground">
                Welcome to Booking System
              </div>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleTheme}
                    className="h-9 w-9 p-0"
                  >
                    {theme === "dark" ? (
                      <Sun className="h-4 w-4" />
                    ) : (
                      <Moon className="h-4 w-4" />
                    )}
                    <span className="sr-only">Toggle theme</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  {theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    className="h-9 w-9 p-0"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Log out</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Scrollable Page Content */}
        <div
          className="flex-1 w-full overflow-y-auto overflow-x-hidden px-4 py-3 space-y-4"
        >
          {/* <Suspense fallback={<LoadingData />}>  */}
          <Outlet />
          {/* </Suspense> */}
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
