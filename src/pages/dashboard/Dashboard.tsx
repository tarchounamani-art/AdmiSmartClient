
import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { Outlet, useLocation } from "react-router-dom";
import espritLogo from "../../assets/images/logo.svg";
import SidebarItem from "../../components/reusable/sidebarItem";
import { adminNavigation, candidatNavigation, type SidebarMenuItem } from "../../libs/dashboardMenus";

interface DashboardProps {
    role: string;
}

export default function Dashboard({ role }: DashboardProps) {
    const location = useLocation();
    const [menuItems, setMenuItems] = useState<SidebarMenuItem[]>([])
    const [openMenu, setOpenMenu] = useState<string | null>(null);
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

    useEffect(() => {
        const matchingMenu = menuItems.find((menu) =>
            menu.children?.some(({ path }) => (
                location.pathname === path ||
                (path !== "/" && location.pathname.startsWith(`${path.replace(/\/$/, "")}/`))
            ))
        );

        setOpenMenu(matchingMenu?.id ?? null);
        setIsMobileSidebarOpen(false);
    }, [menuItems]);


    useEffect(() => {
        if (role == "ADMIN") {
            setMenuItems(adminNavigation)
        }

        if (role == "CANDIDAT") {
            setMenuItems(candidatNavigation)
        }

    }, [location.pathname, role]);


    useEffect(() => {
        if (!openMenu && !isMobileSidebarOpen) return;

        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpenMenu(null);
                setIsMobileSidebarOpen(false);
            }
        };

        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, [openMenu, isMobileSidebarOpen]);

    useEffect(() => {
        if (!isMobileSidebarOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isMobileSidebarOpen]);

    const toggleMenu = (id: string) => {
        setOpenMenu((currentMenu) => currentMenu === id ? null : id);
    };

    const closeMobileSidebar = () => setIsMobileSidebarOpen(false);

    return (
        <div className="flex min-h-screen w-full bg-[#F5F6F2] text-[#24312E]">
            {isMobileSidebarOpen && (
                <button
                    type="button"
                    aria-label="Close navigation"
                    onClick={closeMobileSidebar}
                    className="fixed inset-0 z-30 bg-black/45 md:hidden"
                />
            )}

            <aside
                aria-label="Admin sidebar"
                className={`fixed inset-y-0 left-0 z-40 flex w-[min(260px,calc(100vw-1.5rem))] flex-col bg-[#232222] px-4 py-5 transition-transform duration-200 ease-out md:static md:min-h-screen md:w-[260px] md:shrink-0 md:translate-x-0 ${isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="flex min-h-12 items-center justify-between gap-3 px-1">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="rounded-md bg-white px-2 py-1.5">
                            <img src={espritLogo} alt="Esprit" className="h-8 w-auto" />
                        </div>

                    </div>
                    <button
                        type="button"
                        aria-label="Close sidebar"
                        onClick={closeMobileSidebar}
                        className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-[#F4F4EF] transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94F45] md:hidden"
                    >
                        <Icon icon="solar:close-circle-linear" className="size-5" aria-hidden="true" />
                    </button>
                </div>

                <nav aria-label="Admin navigation" className="mt-8 border-t border-white/10 pt-5">
                    <ul className="flex flex-col gap-1.5">
                        {menuItems.map((item) => (
                            <SidebarItem
                                key={item.id}
                                item={item}
                                isOpen={openMenu === item.id}
                                onToggle={toggleMenu}
                                onNavigate={closeMobileSidebar}
                            />
                        ))}
                    </ul>
                </nav>
            </aside>

            <main className="min-w-0 flex-1">
                <header className="flex min-h-16 items-center gap-3 border-b border-[#24312E]/10 px-4 sm:px-6 md:px-8">
                    <button
                        type="button"
                        aria-label="Open navigation"
                        aria-expanded={isMobileSidebarOpen}
                        onClick={() => setIsMobileSidebarOpen(true)}
                        className="inline-flex size-10 items-center justify-center rounded-lg text-[#24312E] transition-colors hover:bg-[#24312E]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94F45] md:hidden"
                    >
                        <Icon icon="solar:hamburger-menu-linear" className="size-5" aria-hidden="true" />
                    </button>
                    <h1 className="text-lg font-semibold">Admin Dashboard</h1>
                </header>
                <Outlet />
            </main>
        </div>
    );
}

