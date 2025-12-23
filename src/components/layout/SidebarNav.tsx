import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import * as Icons from "lucide-react";
import { useState } from "react";
import { ModuleItem } from "../ContextApi/AuthContext";

function getIcon(name?: string) {
  if (!name) return Icons.Circle; // fallback

  // lucide icons exist as keys of this object
  const Icon = (Icons as Record<string, any>)[name];

  return Icon ?? Icons.Circle;
}

export function SidebarNav({ modules }: { modules: ModuleItem[] }) {
  return (
    <ul className="space-y-2">
      {modules.map((item) => (
        <SidebarItem key={item.name} item={item} />
      ))}
    </ul>
  );
}

function SidebarItem({
  item,
  level = 0,
}: {
  item: ModuleItem;
  level?: number;
}) {
  const Icon = getIcon(item.icon);
  const hasChildren = item.moduleList && item.moduleList.length > 0;

  const [open, setOpen] = useState(false);

  const isParent = hasChildren;
  const fontClass =
    level === 0 ? (isParent ? "font-medium" : "font-medium") : "font-normal";
  return (
    <li>
      {hasChildren ? (
        <>
          {/* Parent Item */}
          <div
            className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-muted-foreground hover:bg-accent/70 hover:text-foreground ${fontClass}`}
            onClick={() => setOpen(!open)}
          >
            <div className="flex items-center gap-3 text-sm">
              <Icon className="h-4 w-4" />
              {item.name}
            </div>
            <Icons.ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                open ? "rotate-180" : ""
              }`}
            />
          </div>

          {/* Nested Items */}
          {open && (
            <ul className="ml-4 mt-1 pl-1 space-y-1 border-l">
              {item.moduleList.map((child) => (
                <SidebarItem key={child.name} item={child} level={level + 1} />
              ))}
            </ul>
          )}
        </>
      ) : (
        // Childless item -> NavLink
        <NavLink
          to={item.path?.startsWith("/") ? item.path : `/${item.path}`}
          className={({ isActive }) =>
            cn(
              `flex items-center rounded-lg px-3 py-2 text-sm transition ${fontClass}`,
              isActive
                ? "bg-primary text-primary-foreground hover:bg-none"
                : "text-muted-foreground hover:bg-accent/70 hover:text-foreground"
            )
          }
        >
          <Icon className="mr-3 h-4 w-4" />
          {item.name}
        </NavLink>
      )}
    </li>
  );
}
