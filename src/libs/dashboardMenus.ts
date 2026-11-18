
export interface SidebarSubItem {
    id: string;
    label: string;
    path: string;
    icon?: string;
}

export interface SidebarMenuItem {
    id: string;
    label: string;
    icon: string;
    path?: string;
    children?: SidebarSubItem[];
}

export const adminNavigation: SidebarMenuItem[] = [
    {
        id: "dashboard",
        label: "Dashboard",
        icon: "solar:home-2-linear",
        path: "/admin",
    },
    {
        id: "configs",
        label: "Configs",
        icon: "solar:home-2-linear",
        children: [
            { id: "langTest", label: "Language Test", path: "/admin/configs/lang" },
            { id: "mainTest", label: "Main Test", path: "/admin/configs/main" },
    ],
    },

];


export const candidatNavigation: SidebarMenuItem[] = [
    {
        id: "dashboard",
        label: "Dashboard",
        icon: "solar:home-2-linear",
        path: "/admin",
    },
    {
        id: "configs",
        label: "Configs",
        icon: "solar:home-2-linear",
        children: [
            { id: "langTest", label: "Language Test", path: "/admin/configs/lang" },
            { id: "mainTest", label: "Main Test", path: "/admin/configs/main" },
    ],
    },

];