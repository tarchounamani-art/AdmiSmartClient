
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
                { id: "programs", label: "Programs", path: "/admin/configs/programs" },
    ],
    },

];

export function dashboardPathForRole(role: string): string | null {
    if (role === "ADMIN") return "/admin";
    if (role === "CANDIDAT") return "/candidat/profile";
    return null;
}

export const candidatNavigation: SidebarMenuItem[] = [
    {
        id: "profile",
        label: "Profile",
        icon: "solar:user-circle-linear",
        path: "/candidat/profile",
    },
    {
        id: "histories",
        label: "Histories",
        icon: "solar:folder-with-files-linear",
        children: [
            { id: "languageTestHistory", label: "Language tests", path: "/candidat/lang-test", icon: "solar:document-text-linear" },
            { id: "mainTestHistory", label: "Main assessment", path: "/candidat/main-test-history", icon: "solar:videocamera-record-linear" },
        ],
    },
];