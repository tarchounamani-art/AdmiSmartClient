import { Icon } from "@iconify/react";
import { NavLink, useLocation } from "react-router-dom";
import type { SidebarMenuItem } from "../../lib/dashboardMenus";

interface SidebarItemProps {
    item: SidebarMenuItem;
    isOpen: boolean;
    onToggle: (id: string) => void;
    onNavigate: () => void;
}

export default function SidebarItem({
    item,
    isOpen,
    onToggle,
    onNavigate,
}: SidebarItemProps) {
    const location = useLocation();
    const hasChildren = Boolean(item.children?.length);
    const isActiveGroup = item.children?.some(({ path }) => {
        const normalizedPath = path.replace(/\/+$/, "") || "/";
        return location.pathname === normalizedPath || (
            normalizedPath !== "/" && location.pathname.startsWith(`${normalizedPath}/`)
        );
    }) ?? false;

    const itemClasses = "flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red focus-visible:ring-offset-2 focus-visible:ring-offset-black";

    if (!hasChildren) {
        if (!item.path) return null;

        return (
            <li>
                <NavLink
                    to={item.path}
                    end
                    onClick={onNavigate}
                    className={({ isActive }) => `${itemClasses} ${
                        isActive
                            ? "bg-white text-black shadow-sm"
                            : "text-white/75 hover:bg-white/10 hover:text-white"
                    }`}
                >
                    <Icon icon={item.icon} className="size-5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                </NavLink>
            </li>
        );
    }

    return (
        <li>
            <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`submenu-${item.id}`}
                onClick={() => onToggle(item.id)}
                className={`${itemClasses} justify-between ${
                    isActiveGroup
                        ? "border-l-2 border-red bg-white/10 text-white"
                        : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
            >
                <span className="flex min-w-0 items-center gap-3">
                    <Icon icon={item.icon} className="size-5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                </span>
                <Icon
                    icon="solar:alt-arrow-down-linear"
                    className={`size-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                />
            </button>

            <div className={`grid transition-[grid-template-rows] duration-200 ease-in-out ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            }`}>
                <ul
                    id={`submenu-${item.id}`}
                    aria-hidden={!isOpen}
                    inert={!isOpen}
                    className="ml-6 min-h-0 space-y-1 overflow-hidden border-l border-white/15 pl-3 pt-1"
                >
                    {item.children?.map((child) => (
                        <li key={child.id}>
                            <NavLink
                                to={child.path}
                                onClick={onNavigate}
                                className={({ isActive }) => `
                                    flex min-h-10 items-center gap-2 rounded-md px-3 py-2
                                    text-sm transition-colors duration-150
                                    focus-visible:outline-none focus-visible:ring-2
                                    focus-visible:ring-red
                                    ${isActive
                                                        ? "border-l-2 border-red bg-white/10 font-medium text-white"
                                                        : "text-white/65 hover:bg-white/10 hover:text-white"
                                    }
                                `}
                            >
                                {child.icon && (
                                    <Icon icon={child.icon} className="size-4 shrink-0" aria-hidden="true" />
                                )}
                                <span>{child.label}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </div>
        </li>
    );
}
