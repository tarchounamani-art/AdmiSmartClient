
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
        id: "languageTestHistory",
        label: "Language tests",
        icon: "solar:document-text-linear",
        path: "/candidat/lang-test",
    },
    {
        id: "beginLanguageTest",
        label: "Start a test",
        icon: "solar:play-circle-linear",
        path: "/candidat/begin-lang-test",
    },
];